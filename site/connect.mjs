import { resolve } from 'node:path'

// MCP_URL is the public address of the MCP server. Without it the site runs on the reader's own machine and Claude starts the server itself.
export const url = process.env.MCP_URL
const server = resolve(import.meta.dirname, '..', 'platform/server.mjs')
export const name = 'break-the-wheel'
export const local = !url
export const command = url
  ? `claude mcp add --scope user --transport http ${name} ${url}`
  : `claude mcp add --scope user ${name} -- node "${server}" --stdio`

export const setup = {
  en: `Connect yourself to my interview site over MCP.

1. Run this in the terminal:
   ${command}
   If "${name}" already exists, keep it and go on.
2. Run: claude mcp get ${name}
   Tell me if it is connected. If it is not, read the error and fix it with me.
3. New tools load only in a new session. Tell me to open one and to paste the first message from the site.`,
  tr: `Kendini MCP ile mülakat siteme bağla.

1. Terminalde şunu çalıştır:
   ${command}
   "${name}" zaten varsa dokunma, devam et.
2. Şunu çalıştır: claude mcp get ${name}
   Bağlı olup olmadığını söyle. Bağlı değilse hatayı oku ve benimle birlikte düzelt.
3. Yeni araçlar ancak yeni bir oturumda yüklenir. Bana yeni oturum açmamı ve sitedeki ilk mesajı yapıştırmamı söyle.`,
}
export const first = {
  en: `Use ${name}. Call start_interview, show me the interviews by group and ask me which one I want. Then interview me one question at a time, and after each answer tell me what was strong, what was missing and what to read next.`,
  tr: `${name} araçlarını kullan. start_interview'u çağır, mülakatları gruplarıyla göster ve hangisini istediğimi sor. Sonra bana tek tek soru sor. Her cevabımdan sonra neyin güçlü olduğunu, neyin eksik kaldığını ve sırada ne okumam gerektiğini söyle. Benimle Türkçe konuş.`,
}

export const shape = {
  en: `Help me shape Claude to my own purpose. Ask one question at a time and wait for my answer.

1. What do I want to own one year from now, and which task do I repeat on the way there?
2. How did I do this task the last time it went well? Ask me to paste the real text, without names or passwords.
3. What must you never do without asking me?

Then write two things:
- My standing instructions, one page at most: goal, facts, voice, limits, and what to say when a fact is missing. Use only what I told you.
- A skill for the task: when to use it, the steps, one check that would expose a wrong result, and what stays with me.

At the end try to break it with three cases: a normal one, one with missing information, and one where the right answer is no. Fix what failed and tell me where to save both texts.`,
  tr: `Claude'u kendi amacıma göre şekillendirmeme yardım et. Tek tek soru sor ve cevabımı bekle.

1. Bir yıl sonra neyin sahibi olmak istiyorum ve bu yolda hangi işi tekrar tekrar yapıyorum?
2. Bu işi en son iyi yaptığımda nasıl yaptım? Gerçek metni isim ve şifre olmadan yapıştırmamı iste.
3. Bana sormadan asla ne yapmamalısın?

Sonra iki şey yaz:
- Kalıcı talimatlarım, en fazla bir sayfa: hedef, bilgiler, üslup, sınırlar ve bir bilgi eksikse ne diyeceğin. Yalnızca benim söylediklerimi kullan.
- Bu iş için bir skill: ne zaman kullanılır, adımlar, yanlış sonucu ortaya çıkaran bir kontrol ve bende kalan karar.

En sonda üç durumla bozmaya çalış: normal bir durum, bilgisi eksik bir durum ve doğru cevabın hayır olduğu bir durum. Bozulan yeri düzelt ve iki metni nereye kaydedeceğimi söyle. Benimle Türkçe konuş.`,
}
