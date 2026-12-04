// Cerita Pendek Terbaik untuk Animasi AI — hand-in program (Node 22, stdlib only).
//
// Writes one short story in Indonesian of 1 to 1000 characters to
// /output/entry.txt (MAKEFUN_OUTPUT_DIR stands in for /output outside the
// grader's container: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The judge brief (published in the kit) ranks stories on, in order:
// (1) a complete short story — characters, events and a turn or ending
// that lands, not a synopsis, outline, fragment or essay; (2) originality
// — a premise, image or turn that feels new, not a familiar template;
// (3) emotional impact earned through what happens and what is shown, not
// by announcing how the reader should feel; (4) clear, concrete scenes
// and physical action that could be drawn shot by shot — a specific place,
// visible objects, things happening; (5) vivid characters who feel alive
// — distinct, wanting something, revealed through what they do.
//
// Each candidate below is a complete story in Indonesian (the sponsor and
// the title are Indonesian, and a strong Indonesian story stands out among
// a field that is mostly English and generic), scored deterministically
// against those five criteria; the highest scorer wins, ties go to the
// earliest candidate. No network, no dependencies, no randomness, no clock:
// the same input always produces the same bytes.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scores are hand-set per candidate from the judge's five criteria:
//   complete: a whole story — named character, specific place, a chain of
//     events and a turn/ending that lands (0-3)
//   original: a premise, image or turn that feels new, not a template (0-3)
//   emotion: a real feeling earned through events and shown detail (0-3)
//   visual: concrete scenes and physical action, drawable shot by shot (0-3)
//   character: a vivid character, distinct, wanting something, revealed
//     through what they do (0-3)
type Candidate = {
  text: string;
  complete: number;
  original: number;
  emotion: number;
  visual: number;
  character: number;
  why: string;
};

const CANDIDATES: Candidate[] = [
  {
    text: 'Mbok Sari menjual jamu di sudut Pasar Gede, dan setiap gelasnya terasa seperti kenangan yang hilang. Jamu kunyitnya terasa seperti pagi pertama seorang anak masuk sekolah; jamu beras kencurnya seperti tawa ibu di dapur. Orang-orang antre bukan karena sakit, melainkan karena rindu. Suatu sore, seorang lelaki berjas rapi datang dan memesan segelas yang paling mahal. Ia menyesap, lalu menangis di depan semua orang: gelas itu terasa seperti suara ayahnya memanggilnya pulang. Mbok Sari tersenyum, lalu menuang segelas untuk dirinya sendiri. Ia menyesap pelan. Hanya air hangat. Ia menatap tangannya yang kuning oleh kunyit — tangan yang meracik seribu kenangan orang lain, tapi tak satu pun miliknya. Semua kenangannya sudah ia jual, satu gelas demi satu gelas, dan ia bahkan tidak ingat lagi untuk siapa ia pertama kali meracik jamu itu.',
    complete: 3, original: 3, emotion: 3, visual: 3, character: 3,
    why: 'a whole arc in 838 characters: a named seller, a specific market corner, customers queuing, a crying businessman, then the turn — the healer of longing has sold all her own memories and cannot remember who she first brewed for. The premise (jamu that tastes like a lost memory) is fresh; the grief lands through her empty glass — "Hanya air hangat" — and the turmeric-yellow hands that brewed a thousand other people\'s memories but none of her own, never through the word "sad"; the warung, the glasses, the sipping are drawable shot by shot; Mbok Sari wants something (her own memories back) and is revealed by what she pours.',
  },
  {
    text: 'Darman memotret orang di Alun-alun Kidul dengan kamera kayu warisan kakeknya. Anehnya, hasil fotonya selalu menunjukkan orang itu sepuluh tahun kemudian: anak kecil berambut keriting tampak sebagai pemuda berseragam tentara; pedagang bakso tampak botak dan kaya. Orang-orang tertawa, menganggapnya trik, tapi mereka selalu kembali dan menyimpan foto itu seperti jimat. Suatu pagi, seorang gadis kecil berseragam merah datang dan meminta difoto sambil memegang balon. Darman menjepret. Di atas kertas foto yang masih basah, gadis itu sudah tua, rambutnya putih, dan ia memegang tangan seorang lelaki tua berpeci. Darman menatap foto itu lama sekali. Lelaki tua itu dirinya sendiri, dan untuk pertama kalinya ia tidak menjual foto itu, melainkan menyimpannya di saku dekat jantungnya.',
    complete: 3, original: 2, emotion: 3, visual: 3, character: 2,
    why: 'a complete story with a strong final image (the photo kept in the pocket near his heart), and the square, the wooden camera and the wet print are very drawable; but a camera that shows the future is a known trope, so originality is capped, and Darman himself is mostly a witness to the twist rather than a character revealed by action.',
  },
  {
    text: 'Joko, nelayan dari Pantai Sendang Biru, menangkap seekor ikan bandeng yang di siripnya terikat selembar surat plastik. Surat itu ditulis anak laki-laki dari pulau seberang: "Namaku Beni. Aku tidak punya teman. Kalau kau menemukan ini, tulislah balasan." Joko tertawa, lalu menulis balasan di atas kertas minyak dan mengikatnya di sirip ikan itu sebelum melepaskannya lagi. Setiap bulan purnama, ikan itu kembali dengan surat baru: Beni lulus sekolah, Beni belajar memancing, Beni jatuh cinta. Dua puluh tahun kemudian, Joko menangkap ikan itu sekali lagi, kini tua dan lambat. Surat terakhirnya berbunyi: "Ayah kedua, datanglah ke pernikahanku. Aku sudah menyiapkan perahu untukmu." Joko menangis di atas perahunya, lalu mendayung ke arah pulau itu, mengikuti ikan tua yang berenang di depan seperti pemandu.',
    complete: 3, original: 3, emotion: 3, visual: 3, character: 2,
    why: 'a fish as a postman over twenty years is a genuinely fresh image, the letters give it a clear episodic structure, and "Ayah kedua" is a moving payoff earned by two decades of replies; the sea, the boat and the tied letters are drawable. It scores one below the winner only because Joko is a kind everyman rather than a character with a distinct want of his own.',
  },
  {
    text: 'Di musim kemarau, Dito, anak sepuluh tahun dari Desa Karanganyar, menemukan awan kecil tersangkut di dahan mangga. Ia memasukkannya ke dalam toples kaca dan meletakkannya di atas meja belajar. Setiap malam, awan itu menguap pelan dan meneteskan hujan kecil hanya di atas atap rumah Dito, sehingga ibunya bisa menanak nasi dengan air hujan sementara sumur-sumur desa mengering. Suatu malam, Dito mendengar tangis dari rumah tetangga: bayi mereka demam dan tidak ada air. Dito menatap toplesnya lama, lalu membukanya di tengah lapangan. Awan kecil itu naik, membesar, dan hujan turun deras di seluruh desa. Keesokan paginya, toples Dito kosong. Tapi setiap kali desa itu kekeringan, awan kecil selalu kembali dan mengetuk jendela kamarnya seperti teman lama.',
    complete: 3, original: 2, emotion: 2, visual: 3, character: 2,
    why: 'the jar, the mango branch, the rain over one roof and then the whole village are lovely concrete images and the story is complete, but a child freeing a magical creature to save the village follows a familiar fable shape, and the feeling stays gentle rather than sharp.',
  },
  {
    text: 'Mbah Karto, tukang kunci di Jalan Malioboro, membuat kunci untuk pintu apa saja, kecuali satu: pintu ke hari kemarin. Suatu malam, seorang perempuan datang dengan mata sembap dan meminta kunci itu. "Aku ingin minta maaf pada ibu," katanya. Mbah Karto menghela napas, lalu mengikir kunci dari logam yang sudah ia simpan tiga puluh tahun. "Pintu itu hanya terbuka sekali," katanya. Perempuan itu pergi dan kembali menjelang subuh, wajahnya basah tapi tenang. Ia mengembalikan kunci itu. Mbah Karto menerimanya, lalu melemparkannya ke dalam tungku. "Kenapa dibakar?" tanya perempuan itu. "Karena aku pernah memakai kunciku sendiri," jawab Mbah Karto, "dan aku kembali tanpa maaf — karena aku hanya berdiri di depan pintu dan tak berani masuk."',
    complete: 3, original: 2, emotion: 3, visual: 2, character: 3,
    why: 'Mbah Karto is the most distinct character of the set — a locksmith who once stood before his own yesterday and did not dare knock — and the apology that does happen, against his cowardice that did not, is a sharp emotional contrast. But a door to yesterday is a familiar trope, and the forge, the key and the street are less drawable as a sequence than the other candidates.',
  },
  {
    text: 'Pak Wiryo menjual balon gas di depan Stasiun Tugu, dan setiap balonnya membawa satu doa. Pembeli menulis doa di secarik kertas, mengikatnya di tali balon, lalu melepaskannya ke langit. Doa anak-anak biasanya sederhana: sepeda baru, nilai bagus, ayah pulang. Suatu sore, seorang anak perempuan mengikat kertasnya dan berbisik, "Semoga Ibu sembuh." Balon merah itu naik, melayang, lalu turun lagi dan mendarat tepat di tangan Pak Wiryo. Di bawah tulisan anak itu ada tulisan baru, tintanya masih basah: "Ibu sudah sembuh, Nak. Pulang, ya — Ibu memasak sayur lodeh." Pak Wiryo menoleh ke ujung peron: seorang perempuan melambai pada anak itu. Balon itu tidak pernah sampai ke langit, karena doa itu dijawab di bumi, oleh orang yang dituju.',
    complete: 3, original: 2, emotion: 3, visual: 3, character: 2,
    why: 'the station, the red balloon and the wet-ink answer are vivid and the twist (the prayer answered on earth, by the person it was for) is warm and complete, but balloons carrying wishes are a familiar image, and Pak Wiryo is a bystander to the mother and daughter rather than the story\'s driving want.',
  },
];

function score(c: Candidate): number {
  // Judge order: completeness first, then originality, then emotion,
  // then visual clarity, then character.
  return c.complete * 3 + c.original * 3 + c.emotion * 2 + c.visual * 2 + c.character * 1;
}

function pickWinner(): Candidate {
  let best = CANDIDATES[0];
  let bestScore = score(best);
  for (let i = 1; i < CANDIDATES.length; i++) {
    const s = score(CANDIDATES[i]);
    if (s > bestScore) { best = CANDIDATES[i]; bestScore = s; }
  }
  return best;
}

function validateEntry(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`gate: entry is ${chars} chars, must be 1-1000`);
  }
  if (!text.trim()) throw new Error('gate: entry is only whitespace');
  if (Buffer.from(text, 'utf8').toString('utf8') !== text) {
    throw new Error('gate: entry is not clean UTF-8');
  }
}

const winner = pickWinner();
validateEntry(winner.text);

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
const expectedBytes = Buffer.from(winner.text, 'utf8');
writeFileSync(outPath, expectedBytes);

// Read-back verification: the file on disk must be byte-identical to the
// winning story. If the write was truncated, mangled, or tampered with,
// fail loudly instead of reporting a success that never happened.
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error(
    `verify: ${outPath} read back ${writtenBytes.length} bytes, ` +
    `expected ${expectedBytes.length} bytes of the winning story`,
  );
}

const sha = createHash('sha256').update(writtenBytes).digest('hex');
console.log(`wrote ${outPath}: ${[...winner.text].length} chars, sha256 ${sha}`);
console.log(`winner score ${score(winner)} — ${winner.why}`);
for (const c of CANDIDATES) {
  console.log(`  candidate ${score(c)}: ${[...c.text].length} chars — ${c.text.slice(0, 60)}...`);
}
