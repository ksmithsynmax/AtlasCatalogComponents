import type { Config, Context } from '@netlify/edge-functions'

/**
 * Password gate for the shared Storybook prototype.
 *
 * Runs at the edge in front of the static `storybook-static` build. Until the
 * visitor enters the shared password, every request is answered with the login
 * screen. On success we set an HMAC-signed cookie derived from the password, so
 * the cookie cannot be forged without knowing the secret and rotates whenever
 * the password changes.
 *
 * Set `PROTOTYPE_PASSWORD` in the Netlify site environment variables.
 */

const COOKIE = 'atlas_prototype'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days
const TOKEN_PAYLOAD = 'atlas-prototype-unlock'

function expectedPassword() {
  return Deno.env.get('PROTOTYPE_PASSWORD') ?? Deno.env.get('VITE_PROTOTYPE_PASSWORD') ?? ''
}

async function unlockToken(secret: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(TOKEN_PAYLOAD))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function cookieHasUnlock(cookieHeader: string | null, secret: string) {
  const match = cookieHeader?.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))
  if (!match) return false
  return timingSafeEqual(match[1], await unlockToken(secret))
}

function json(body: unknown, init: { status?: number; cookie?: string } = {}) {
  const headers = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' })
  if (init.cookie) headers.set('set-cookie', init.cookie)
  return new Response(JSON.stringify(body), { status: init.status ?? 200, headers })
}

export default async (req: Request, context: Context) => {
  const secret = expectedPassword()

  // Handle the unlock submission.
  if (req.method === 'POST' && new URL(req.url).pathname === '/api/unlock') {
    if (!secret) return json({ unlocked: false }, { status: 503 })
    let password = ''
    try {
      const body = (await req.json()) as { password?: string }
      password = typeof body.password === 'string' ? body.password.trim() : ''
    } catch {
      return json({ unlocked: false }, { status: 400 })
    }
    if (!timingSafeEqual(password, secret)) {
      return json({ unlocked: false }, { status: 401 })
    }
    const cookie = `${COOKIE}=${await unlockToken(secret)}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${COOKIE_MAX_AGE}`
    return json({ unlocked: true }, { cookie })
  }

  // If no password is configured, don't lock anyone out.
  if (!secret) return context.next()

  // Already unlocked -> serve Storybook.
  if (await cookieHasUnlock(req.headers.get('cookie'), secret)) {
    return context.next()
  }

  // Otherwise show the gate.
  return new Response(loginPage(), {
    status: 401,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
}

export const config: Config = { path: '/*' }

const WORDMARK = `<svg width="180" height="44" viewBox="0 0 140 34" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-label="SynMax Intelligence"><path fill-rule="evenodd" clip-rule="evenodd" d="M54.3976 3.50317L60.2141 10.4841C63.4198 14.3198 66.0496 17.465 66.088 17.465C66.1264 17.465 66.1457 13.5718 66.1457 8.81557V0.166123H64.7636V13.9362C64.7443 13.9362 58.9279 6.97445 58.9279 6.97445C55.7413 3.15796 53.0922 0.0126953 53.0539 0.0126953C53.0155 0.0126953 52.9963 3.9059 52.9963 8.66215V17.3308H54.3784V10.4266C54.3976 10.4266 54.3784 3.50317 54.3784 3.50317H54.3976ZM26.6591 17.5226C25.1235 17.2541 23.4726 16.391 22.2441 15.2595L21.8026 14.8376L22.6855 13.917L23.1847 14.3774C24.6435 15.7198 26.2369 16.3335 28.2525 16.3335C30.2681 16.3335 30.8631 15.95 31.7078 15.1253C32.4372 14.3965 32.802 13.3033 32.6292 12.2677C32.4756 11.3855 32.0533 10.7526 31.1895 10.2156C30.4984 9.7745 29.7689 9.52517 27.6957 9.00736C26.6016 8.73887 25.469 8.41282 25.1811 8.29776C23.7797 7.7224 22.9927 6.82102 22.7048 5.53607C22.5512 4.86483 22.5512 4.4429 22.7048 3.84838C23.0119 2.54424 23.9525 1.45107 25.3731 0.760653C26.2753 0.31955 26.7935 0.1853 27.8877 0.146944C29.5002 0.0702305 31.1319 0.472976 32.418 1.24011L33.0131 1.6045L32.5907 2.08397C32.3604 2.33328 32.1493 2.56342 32.1493 2.56342C32.13 2.56342 31.9573 2.44835 31.7654 2.33328C30.8823 1.75793 29.5386 1.43189 28.2716 1.43189C27.0047 1.43189 25.8338 1.79628 24.9315 2.67849C24.2213 3.38809 24.0293 3.8292 24.0869 4.76894C24.1445 5.88129 24.6244 6.59088 25.6418 7.05116C25.9105 7.16623 26.9855 7.47309 28.0029 7.7224C30.172 8.24022 30.6712 8.39365 31.4006 8.75803C32.8979 9.50599 33.7234 10.3882 34.0113 11.6156C34.1456 12.1526 34.1265 13.38 33.9729 13.9554C33.493 15.7773 31.9573 17.1006 29.8074 17.5417C29.0971 17.6568 27.4462 17.6568 26.6591 17.5226ZM0.0916941 17.7144C0.130087 17.7527 0.514009 17.8295 0.936325 17.8678C1.93452 17.9445 3.95012 17.8869 5.10188 17.7527C7.59739 17.4266 10.0929 16.4869 11.9933 15.1637C12.9147 14.5116 14.3928 13.0348 15.0455 12.1143C16.4276 10.1581 17.349 7.56898 17.6178 4.80729C17.7329 3.57987 17.6946 0.43462 17.541 0.357906C17.3683 0.262014 15.4486 0.1853 14.2969 0.242836C9.65137 0.453799 5.86973 2.16067 3.35504 5.15251C1.60819 7.22377 0.571598 9.75532 0.11089 13.0157C-0.0234828 13.8403 -0.0426788 17.5801 0.0916941 17.7144ZM12.5692 13.2649C10.4384 15.2979 7.50141 16.4485 3.83494 16.717C1.08989 16.9088 1.07069 16.9088 1.12828 14.6841C1.20507 12.0376 1.68498 10.0621 2.74076 8.01009C3.89253 5.76621 5.58179 4.07851 7.86613 2.92781C9.95851 1.873 12.3964 1.31683 15.0263 1.31683C17.6562 1.31683 16.6388 1.48943 16.562 3.13878C16.3508 7.74158 15.1415 10.8102 12.5692 13.2649ZM8.32684 13.8595L9.0371 13.8211C10.3425 13.7253 11.3023 13.3033 12.2044 12.4019C13.1259 11.5005 13.6442 10.2732 13.6442 9.00736V8.45118H12.4924V9.04572C12.4924 10.1964 11.9741 11.2704 11.0719 11.9608C10.4384 12.4403 9.88173 12.6321 9.0179 12.6896H8.32684V13.8595ZM8.42282 11.6923C7.5398 11.5581 6.81035 11.0211 6.40723 10.1964C6.17688 9.73614 6.15768 9.62107 6.15768 9.00736C6.15768 8.39366 6.19606 8.2594 6.36883 7.89501C6.61838 7.33884 7.15588 6.82102 7.71256 6.55253C8.07729 6.37992 8.25006 6.34156 8.86433 6.34156C9.47861 6.34156 9.63218 6.34156 10.0161 6.55253C10.496 6.78266 11.0527 7.33884 11.283 7.79912C12.262 9.73614 10.5728 12.0183 8.42282 11.6923ZM4.5452 6.91692C4.18047 7.66488 4.10369 8.01009 4.0269 8.91147L3.96932 9.56353H5.12108V9.10326C5.12108 6.97445 6.75276 5.30593 8.86433 5.30593H9.38263V4.15523H8.97951C8.23086 4.15523 7.38623 4.36619 6.71436 4.69222C5.81215 5.19086 4.96752 6.03471 4.5452 6.91692ZM42.2848 14.7801V12.2485L49.0035 0.31955H49.7521C50.1552 0.31955 50.4816 0.31955 50.4816 0.357906C50.4816 0.396263 48.9459 3.10042 47.0647 6.41827L43.6477 12.4403V17.3308H42.2656V14.7801H42.2848ZM71.1942 0.0318737C71.1366 0.0318737 69.5049 16.4485 69.4858 17.1582C69.4858 17.3116 69.5049 17.3308 70.1769 17.3308C70.8487 17.3308 70.8678 17.3308 70.8678 17.1582C70.8678 16.9856 72.0581 4.30865 72.1156 3.92508C72.1156 3.8292 73.2098 5.57443 74.9375 8.45118C76.4924 11.0402 77.7785 13.1307 77.8361 13.1499C77.8937 13.1499 79.1798 11.0402 80.7347 8.47036C83.3646 4.09769 83.5374 3.81002 83.5757 4.04016C83.5757 4.19359 83.8829 7.07034 84.19 10.4457C84.4972 13.8403 84.7851 16.7554 84.8043 16.9664L84.8427 17.3308H86.2056L86.1672 17.0048C86.1672 16.813 85.7641 12.9389 85.3226 8.37448C84.8811 3.81002 84.5164 0.0510521 84.4779 0.0318737C84.4779 0.0318737 84.4012 0.0318737 84.3628 0.0702305C84.3244 0.108587 82.8655 2.52506 81.1187 5.45936C79.3718 8.37448 77.9128 10.8102 77.8553 10.8677C77.7785 10.9444 77.0107 9.71696 74.496 5.49772C72.7299 2.4867 71.2326 0.0318737 71.1942 0.0318737ZM88.6435 16.9664C90.1601 13.3609 95.8997 0.0702305 95.9573 0.0702305C96.0148 0.0702305 97.6849 3.94426 99.7197 8.68133L103.425 17.2924H102.734C102.349 17.3116 102.024 17.3116 101.985 17.2924C101.947 17.2732 100.602 14.0513 98.9711 10.1772C97.3394 6.30321 95.9765 3.1196 95.938 3.13878C95.8997 3.13878 94.5368 6.34156 92.9051 10.2348L89.9297 17.3116H89.2002C89.2002 17.3308 88.4708 17.3499 88.4708 17.3499L88.6435 16.9664ZM108.454 12.9006C106.841 15.2979 105.498 17.2541 105.498 17.2732C105.498 17.2924 105.863 17.3116 106.285 17.3116H107.071L109.605 13.5526C110.987 11.4814 112.159 9.79368 112.197 9.79368C112.235 9.79368 113.406 11.4814 114.788 13.5526L117.303 17.3116H118.916L113.004 8.56626L114.097 6.91692C114.367 6.51417 114.769 5.90046 115.23 5.2484C115.768 4.42373 116.363 3.54151 116.861 2.79357L118.532 0.300371H116.977L114.193 4.42373C113.848 4.92237 113.445 5.51689 113.023 6.14978L112.926 6.30321L112.869 6.37992C111.429 8.5279 109.682 11.1169 108.474 12.9006H108.454ZM38.3305 5.47854C36.7563 2.71685 35.4894 0.43462 35.4702 0.396263C35.451 0.357906 35.7773 0.31955 36.1997 0.31955H36.9483L39.463 4.78812L41.9777 9.2375L41.6514 9.8512C41.4786 10.1772 41.2866 10.4649 41.2482 10.4841C41.1907 10.4841 39.8853 8.24022 38.3305 5.47854ZM105.632 0.54969C105.709 0.664761 106.765 2.21821 107.974 4.0018C109.184 5.78539 110.201 7.22377 110.22 7.20459C110.22 7.20459 110.432 6.9361 110.623 6.64842L110.987 6.11142L109.894 4.50044C109.51 3.92508 108.991 3.17712 108.569 2.52506C108.338 2.17985 108.128 1.85382 107.955 1.62368L107.091 0.357906H105.479L105.632 0.54969Z"/><path d="M38.2416 25.0889H36.9746V33.8343H38.2416V25.0889Z"/><path d="M47.6088 30.8811L41.9844 24.8975V33.8346H43.2512V28.0619L48.8758 33.988V25.0125H47.6088V30.8811Z"/><path d="M119.075 30.8811L113.432 24.8975V33.8346H114.699V28.0619L120.323 33.988V25.0125H119.075V30.8811Z"/><path d="M52.1191 26.3164H54.6722V33.8343H55.92V26.3164H58.4539V25.0889H52.1191V26.3164Z"/><path d="M61.6992 33.8343H67.2085V32.6068H62.9469V30.1904H66.6711V28.9629H62.9469V26.3164H67.2085V25.0889H61.6992V33.8343Z"/><path d="M71.8919 25.1465H70.625V33.8342H76.1535V32.6068H71.8919V25.1465Z"/><path d="M80.6459 25.1465H79.3789V33.8342H84.9074V32.6068H80.6459V25.1465Z"/><path d="M89.3998 25.0889H88.1328V33.8343H89.3998V25.0889Z"/><path d="M96.9438 30.4587H99.6312C99.5736 30.7463 99.4777 30.9957 99.3625 31.2257C99.209 31.5518 98.9977 31.8203 98.7674 32.0504C98.537 32.2806 98.2492 32.4532 97.942 32.5683C97.2893 32.8176 96.5023 32.8176 95.8304 32.5107C95.4849 32.3573 95.1585 32.1463 94.8898 31.8587C94.6211 31.571 94.4099 31.2257 94.2371 30.823C94.0836 30.4203 94.0068 29.96 94.0068 29.4613C94.0068 28.9628 94.0836 28.5025 94.2371 28.0997C94.3908 27.6969 94.6211 27.3518 94.8898 27.064C95.1585 26.7764 95.4657 26.5654 95.8304 26.412C96.1759 26.2586 96.5599 26.1819 96.9438 26.1819C97.3277 26.1819 97.8844 26.2777 98.2876 26.4695C98.6907 26.6613 98.9978 26.9106 99.2282 27.2367L99.3625 27.4093L100.572 27.0257L100.361 26.6997C100.034 26.1627 99.5545 25.7407 98.9594 25.4339C98.3643 25.1271 97.6924 24.9736 96.9438 24.9736C96.1951 24.9736 95.8305 25.0887 95.3313 25.2996C94.8322 25.5107 94.3715 25.8174 93.9876 26.2202C93.6037 26.623 93.2966 27.0833 93.0662 27.6394C92.8359 28.1956 92.7207 28.8093 92.7207 29.4806C92.7207 30.1518 92.8359 30.7655 93.0662 31.3217C93.2966 31.8778 93.6037 32.3573 93.9876 32.7409C94.3715 33.1436 94.8322 33.4504 95.3313 33.6615C95.8496 33.8724 96.3871 33.9875 96.9438 33.9875C97.5004 33.9875 98.038 33.8915 98.537 33.6806C99.017 33.4697 99.4584 33.1819 99.8232 32.7984C100.188 32.4149 100.476 31.9546 100.687 31.4368C100.898 30.919 101.013 30.3243 101.052 29.6915V29.2695H96.963V30.4587H96.9438Z"/><path d="M104.314 33.8343H109.824V32.6068H105.581V30.1904H109.305V28.9629H105.581V26.3164H109.824V25.0889H104.314V33.8343Z"/><path d="M125.622 27.0647C125.89 26.7771 126.198 26.5661 126.562 26.4127C126.908 26.2593 127.293 26.1826 127.676 26.1826C128.06 26.1826 128.655 26.2976 129.058 26.4894C129.461 26.7004 129.787 26.988 130.018 27.3332L130.133 27.525L131.362 27.1607L131.169 26.8346C130.824 26.2593 130.344 25.7797 129.749 25.4537C129.135 25.1277 128.444 24.9551 127.657 24.9551C126.87 24.9551 126.543 25.0702 126.045 25.2812C125.545 25.4921 125.084 25.799 124.701 26.2017C124.317 26.6044 124.009 27.0647 123.779 27.6209C123.549 28.1771 123.434 28.7908 123.434 29.462C123.434 30.1333 123.549 30.747 123.779 31.3031C124.009 31.8594 124.317 32.3388 124.701 32.7224C125.084 33.1251 125.545 33.432 126.045 33.6429C126.562 33.8538 127.1 33.9689 127.657 33.9689C128.214 33.9689 129.096 33.7964 129.711 33.4704C130.325 33.1443 130.824 32.6648 131.169 32.0703L131.362 31.7443L130.133 31.3798L130.018 31.5716C129.787 31.9361 129.442 32.2237 129.039 32.4347C128.29 32.7991 127.35 32.8566 126.543 32.5114C126.198 32.3579 125.871 32.147 125.603 31.8594C125.335 31.5716 125.123 31.2264 124.95 30.8237C124.797 30.421 124.72 29.9607 124.72 29.462C124.72 28.9634 124.797 28.5031 124.95 28.1004C125.123 27.6976 125.354 27.3332 125.622 27.0647Z"/><path d="M139.999 26.3164V25.0889H134.471V33.8343H139.999V32.6068H135.738V30.1904H139.461V28.9629H135.738V26.3164H139.999Z"/></svg>`

function loginPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Atlas prototype</title>
<style>
  :root {
    --bg: #0A0E19;
    --card: #1A2133;
    --border: rgba(255, 255, 255, 0.08);
    --text: #F5F7FA;
    --muted: #9AA5B8;
    --field: #0D1420;
    --accent: #19A6C4;
    --accent-text: #0A0E19;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }
  .card {
    width: 100%;
    max-width: 420px;
    padding: 40px 36px;
    border: 1px solid var(--border);
    border-radius: 16px;
    background: var(--card);
    text-align: center;
  }
  .logo { color: var(--text); margin-bottom: 28px; }
  h1 { font-size: 26px; font-weight: 600; margin: 0 0 8px; }
  p.sub { font-size: 15px; color: var(--muted); margin: 0 0 28px; }
  .field {
    display: flex;
    align-items: center;
    background: var(--field);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 0 10px 0 16px;
    transition: border-color 0.15s ease;
  }
  .field:focus-within { border-color: var(--accent); }
  .field input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text);
    font-size: 16px;
    padding: 14px 0;
  }
  .field input::placeholder { color: var(--muted); }
  .eye {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border: none;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
    border-radius: 8px;
  }
  .eye:hover { color: var(--text); }
  .error { color: #F08080; font-size: 13px; min-height: 18px; margin: 10px 0 0; text-align: left; }
  button.unlock {
    margin-top: 20px;
    width: auto;
    min-width: 120px;
    padding: 12px 28px;
    border: none;
    border-radius: 10px;
    background: var(--accent);
    color: var(--accent-text);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s ease;
  }
  button.unlock:hover { opacity: 0.9; }
  button.unlock:disabled { opacity: 0.6; cursor: default; }
</style>
</head>
<body>
  <form class="card" id="gate">
    <div class="logo">${WORDMARK}</div>
    <h1>Atlas prototype</h1>
    <p class="sub">Enter the password to continue.</p>
    <div class="field">
      <input id="pw" type="password" placeholder="Password" aria-label="Prototype password" autofocus autocomplete="current-password" />
      <button class="eye" type="button" id="toggle" aria-label="Show password">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
      </button>
    </div>
    <p class="error" id="error"></p>
    <button class="unlock" type="submit" id="submit">Unlock</button>
  </form>
  <script>
    var form = document.getElementById('gate');
    var pw = document.getElementById('pw');
    var err = document.getElementById('error');
    var submit = document.getElementById('submit');
    var toggle = document.getElementById('toggle');
    toggle.addEventListener('click', function () {
      var show = pw.type === 'password';
      pw.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      pw.focus();
    });
    pw.addEventListener('input', function () { err.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      submit.disabled = true;
      fetch('/api/unlock', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: pw.value })
      }).then(function (r) {
        if (r.ok) { window.location.reload(); return; }
        err.textContent = "That password doesn't match.";
        submit.disabled = false;
      }).catch(function () {
        err.textContent = 'Something went wrong. Try again.';
        submit.disabled = false;
      });
    });
  </script>
</body>
</html>`
}
