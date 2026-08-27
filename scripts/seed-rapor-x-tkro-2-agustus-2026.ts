/** Seed Rapor Jiwa X TKRO 2, Agustus 2026 — hasil pengamatan bersama guru. */
import { config } from "dotenv";
import { and, eq, ilike, sql } from "drizzle-orm";
config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

import { db } from "../lib/db";
import { elemenKustom, kelas, raporJiwa, raporJiwaItem, siswa, tahunAjaran, users } from "../lib/db/schema";

const BULAN = 8, TAHUN = 2026, NAMA_KELAS = "X TKRO 2";
const IBADAH = "k_kesadaran_beribadah_dan_bermuamalah";
const ARAH = "k_arah_perkembangan_masa_depan";
type Entri = { nama: string; relasi: string; sikap: string; partisipasi: string; ibadah: string; arah: string; momen?: string };
const e = (nama: string, relasi: string, sikap: string, partisipasi: string, ibadah: string, arah: string, momen?: string): Entri => ({ nama, relasi, sikap, partisipasi, ibadah, arah, momen });

const data: Entri[] = [
  e("Ahmat Husaini",
    "Kami melihat Ahmat sebagai pribadi yang ramah, mudah diajak berbicara, dan mampu bergaul dengan berbagai teman. Pembawaannya yang santai dan mudah diajak bercanda membuatnya cukup mudah diterima dalam lingkungan kelas.",
    "Ahmat memiliki kemampuan menyesuaikan diri yang baik. Kegemarannya bermain Mobile Legends dapat menjadi sarana hiburan dan membangun komunikasi bersama teman, tetapi kami berharap ia tetap mampu mengatur waktu agar permainan tidak mengambil perhatian dari belajar, istirahat, dan tanggung jawab lainnya.",
    "Kemampuan Ahmat berkomunikasi dengan banyak teman merupakan modal yang baik untuk kegiatan kelompok. Kami berharap ia tidak hanya aktif ketika berbicara santai, tetapi juga semakin berani menggunakan kemampuan komunikasinya dalam diskusi dan kegiatan pembelajaran.",
    "Ahmat dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keramahan dan kemudahan bergaulnya terus disertai kesantunan, kemampuan menjaga waktu, serta kepedulian kepada teman.",
    "Kemampuan membangun relasi merupakan bekal penting dalam dunia kerja. Jika Ahmat mampu menggabungkannya dengan disiplin, keterampilan teknis, dan pengaturan waktu yang baik, ia akan tumbuh menjadi pribadi yang mudah bekerja sama dan dapat dipercaya."),
  e("Akbar Layudza",
    "Kami melihat Akbar lebih sering menikmati waktu sendiri dan menggunakan telepon genggam. Ia masih belum banyak terlibat dalam kebersamaan kelas. Kami berharap ia perlahan mulai membuka komunikasi, menyapa, dan memberi kesempatan kepada teman untuk mengenalnya.",
    "Akbar memiliki pembawaan yang tenang dan cenderung pendiam. Tidak ada yang salah dengan menjadi pribadi yang tenang, tetapi kami tidak ingin rasa malu membuat kemampuan serta pendapatnya terus tersembunyi.",
    "Dalam pembelajaran, Akbar dapat mengikuti kegiatan sebagaimana siswa lainnya. Kami berharap ia mulai mengambil langkah kecil, seperti menyampaikan satu pertanyaan, membantu kelompok, atau mencoba menjawab ketika memperoleh kesempatan.",
    "Akbar dapat mengikuti kegiatan keagamaan dengan cukup baik. Kami berharap kebiasaan ini membantunya membangun kedisiplinan, ketenangan, dan keberanian menjalin hubungan baik dengan orang lain.",
    "Dunia kerja membutuhkan kemampuan teknis sekaligus kemampuan berkomunikasi. Kami berharap Akbar mulai mengurangi ketergantungan pada telepon genggam ketika berada dalam kebersamaan dan memberi ruang bagi dirinya untuk belajar bekerja dengan orang lain."),
  e("Albar Alyudzi",
    "Kami melihat Albar masih lebih nyaman menghabiskan waktu sendiri dan belum banyak mengambil bagian dalam pergaulan kelas. Kami berharap ia perlahan berani memulai percakapan dan mengenal teman-temannya lebih dekat.",
    "Albar memiliki pembawaan yang tenang dan tidak banyak berbicara. Ketenangan tersebut dapat menjadi kekuatan apabila disertai keberanian menyampaikan kebutuhan, pendapat, dan kesulitan yang sedang dihadapi.",
    "Albar dapat mengikuti pembelajaran dengan cukup baik, tetapi keterlibatannya masih perlu ditingkatkan. Kami ingin memberinya ruang yang aman untuk mencoba tanpa khawatir dinilai ketika jawabannya belum sempurna.",
    "Albar dapat mengikuti kegiatan keagamaan dengan tertib. Kami berharap kebiasaan tersebut semakin mendukung keterbukaan, kesantunan, dan kepeduliannya kepada orang di sekitarnya.",
    "Albar tidak perlu menjadi orang yang paling banyak berbicara. Ia hanya perlu belajar hadir, berkomunikasi, dan menunjukkan kemampuan ketika dibutuhkan. Kebiasaan tersebut akan sangat membantunya dalam pendidikan kejuruan dan pekerjaan."),
  e("Alief Adithia Rahmadi",
    "Kami melihat Alief sebagai siswa yang lucu, baik, ramah, dan mampu membuat suasana terasa lebih menyenangkan. Dalam pergaulan, ia cukup mudah berinteraksi dan menikmati kebersamaan bersama teman.",
    "Dalam beberapa kesempatan, Alief dapat merasa tersinggung ketika menjadi sasaran candaan, meskipun biasanya perasaannya segera kembali tenang. Kami berharap ia semakin mampu menyampaikan batasan dengan baik, tanpa perlu memendam atau merespons secara berlebihan.",
    "Alief menunjukkan antusiasme yang cukup baik dalam pembelajaran. Kami berharap ia terus menjaga rasa ingin tahu dan menggunakan keberaniannya untuk bertanya, berdiskusi, serta membantu menciptakan suasana belajar yang positif.",
    "Alief dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap ia terus belajar memaafkan, menyampaikan perasaan dengan santun, dan memahami bahwa setiap orang perlu saling menjaga ketika bercanda.",
    "Kemampuan membawa keceriaan akan menjadi kekuatan apabila disertai kestabilan emosi dan komunikasi yang baik. Kami percaya Alief dapat tumbuh menjadi pribadi yang menyenangkan sekaligus matang dalam menghadapi orang lain."),
  e("Alviannur",
    "Kami melihat Alviannur sebagai siswa yang baik dan mau berbagi. Saat ini pergaulannya masih berada pada lingkungan yang terbatas. Kami berharap ia semakin terbuka mengenal dan bekerja sama dengan lebih banyak teman.",
    "Kehadirannya di sekolah cukup baik dan menjadi kebiasaan positif yang perlu dijaga. Kemauan berbagi menunjukkan bahwa ia memiliki kepedulian dan tidak hanya memikirkan dirinya sendiri.",
    "Kami berharap Alviannur lebih berani mengambil bagian dalam kegiatan kelas. Kebiasaan hadir akan menjadi lebih bermakna ketika disertai keterlibatan, kemauan bertanya, dan kesediaan membantu kelompok.",
    "Alviannur dapat mengikuti kegiatan keagamaan dengan baik. Sikap mau berbagi merupakan nilai positif yang perlu terus dikembangkan menjadi kepedulian yang konsisten.",
    "Kehadiran, kepedulian, dan kemampuan berbagi merupakan dasar karakter yang baik. Jika disertai keberanian berkomunikasi dan keterampilan yang terus diasah, Alviannur akan lebih siap membangun masa depannya."),
  e("Amirul Zaqi",
    "Kami melihat Amirul sebagai siswa yang baik, mampu bergaul dengan banyak teman, dan dapat menyesuaikan diri bahkan di luar lingkungan kelasnya. Ia juga mampu bercanda dengan baik tanpa harus membuat orang lain merasa tidak nyaman.",
    "Amirul masih terlihat malu dalam beberapa situasi, tetapi ia telah menunjukkan bahwa rasa malu tersebut tidak sepenuhnya menghalanginya untuk mencoba. Keberanian seperti ini perlu terus diapresiasi.",
    "Kami mengapresiasi keberanian Amirul melakukan presentasi dalam pelajaran Pak Abid. Meskipun masih terlihat malu, ia tetap bersedia tampil. Kami berharap pengalaman tersebut menjadi awal untuk semakin percaya diri berbicara di depan kelas.",
    "Amirul dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kebaikan dan kemampuannya bergaul terus disertai kesantunan serta rasa hormat kepada teman maupun guru.",
    "Kemampuan bergaul dan keberanian tampil merupakan bekal yang sangat baik. Jika terus dilatih, Amirul dapat berkembang menjadi pribadi yang komunikatif dan siap menjelaskan pengetahuan maupun keterampilannya kepada orang lain.",
    "Kami mengapresiasi Amirul yang bersedia melakukan presentasi meskipun masih merasa malu. Keberanian untuk berdiri dan mencoba merupakan langkah penting dalam menumbuhkan rasa percaya diri."),
  e("Dimas Eka Saputra",
    "Kami melihat Dimas mudah bergaul dengan teman sekelas dan sering membagikan cerita-cerita lucu. Kehadirannya dapat membuat suasana menjadi lebih hidup dan membantu membangun keakraban.",
    "Dimas memiliki keberanian untuk tampil dan tidak terlalu takut menjadi pusat perhatian. Kami berharap keberanian ini terus disertai kesungguhan, kemampuan mempersiapkan diri, dan kemauan menerima masukan.",
    "Kami sangat mengapresiasi keterlibatan Dimas dalam lomba debat pada leg pertama. Kesediaannya mewakili kelas menunjukkan bahwa ia memiliki keberanian berbicara dan mengambil tanggung jawab.",
    "Dimas dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kemampuan berbicara dan bercandanya selalu disertai kesantunan serta penghargaan kepada orang lain.",
    "Kemampuan bergaul, membawa suasana, dan tampil di depan orang lain merupakan kekuatan komunikasi yang berharga. Jika Dimas terus memperkaya pengetahuan dan belajar menyusun pemikiran dengan baik, kemampuan tersebut akan sangat berguna di masa depan.",
    "Dimas berani tampil dalam lomba debat pada leg pertama sebagai perwakilan kelas X TKRO 2. Kami bangga terhadap kesediaannya menyampaikan gagasan dan menghadapi suasana perlombaan."),
  e("Ikhsan Evandra",
    "Kami melihat Ikhsan sebagai siswa yang pendiam dan belum banyak berinteraksi dengan teman-teman di kelasnya sendiri. Ia terkadang bergaul dengan siswa TKRO 1, yang menunjukkan bahwa sebenarnya ia memiliki kemampuan membangun relasi ketika merasa nyaman.",
    "Ikhsan lebih sering menggunakan telepon genggam dan masih terlihat malu membuka percakapan. Kami berharap telepon genggam tidak menjadi tempat bersembunyi dari interaksi yang sebenarnya dapat membantunya berkembang.",
    "Dalam pembelajaran, Ikhsan dapat mengikuti kegiatan sebagaimana siswa lainnya. Kami ingin mendorongnya mengambil langkah kecil untuk terlibat, seperti duduk bersama kelompok, bertanya, atau menyampaikan satu tanggapan.",
    "Ikhsan dapat mengikuti kegiatan keagamaan dengan cukup baik. Kami berharap kegiatan bersama menjadi ruang untuk melatih keterbukaan, kesantunan, dan rasa menjadi bagian dari lingkungan.",
    "Ikhsan tidak perlu menjadi orang yang paling banyak berbicara, tetapi ia perlu mampu berkomunikasi ketika bekerja bersama orang lain. Kami percaya kemampuan tersebut dapat tumbuh apabila ia mulai mengurangi waktu sendiri dan memberi kesempatan kepada teman untuk mengenalnya."),
  e("Jami Wardana",
    "Kami melihat Jami mampu menjadi bagian dari lingkungan kelas dan memiliki kesempatan untuk membangun hubungan yang semakin positif. Kami berharap ia terus belajar mendengarkan, menghargai, dan bekerja sama dengan berbagai karakter teman.",
    "Jami memiliki potensi yang dapat berkembang melalui kedisiplinan dan kebiasaan menyelesaikan tanggung jawab. Setiap kemajuan kecil perlu dijaga agar menjadi kebiasaan yang kuat.",
    "Kami berharap Jami semakin berani bertanya, mencoba, dan mengambil peran dalam kegiatan kelompok maupun praktik. Kemampuan tidak akan terlihat jika tidak pernah diberi kesempatan untuk digunakan.",
    "Jami dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kebiasaan tersebut terus menumbuhkan kejujuran, tanggung jawab, dan kepedulian kepada sesama.",
    "Kedisiplinan dan keberanian mencoba akan membantu Jami mengenali keterampilan yang dapat dikembangkan sebagai bekal masa depan."),
  e("Mirza Aiman",
    "Kami melihat Mirza sebagai siswa yang seru, ramah, dan mampu bergaul dengan banyak teman di sekolah. Ia menikmati kebersamaan dengan teman sebaya dan sering membangun suasana melalui candaan.",
    "Kemampuan Mirza menyesuaikan diri merupakan kekuatan sosial yang baik. Kami berharap ia terus belajar membedakan waktu untuk bercanda, belajar, dan menjalankan tanggung jawab.",
    "Kami ingin mendorong Mirza agar kemampuan komunikasinya tidak hanya digunakan dalam pergaulan, tetapi juga dalam diskusi, presentasi, dan kegiatan kelas. Ia memiliki modal untuk menjadi lebih aktif.",
    "Mirza dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keramahan dan keceriannya terus disertai kemampuan menjaga perkataan dan menghargai suasana.",
    "Orang yang mudah bergaul memiliki peluang besar membangun jaringan dan kerja sama. Jika Mirza menggabungkannya dengan disiplin dan keterampilan, ia akan memiliki bekal yang kuat untuk dunia kerja."),
  e("Mohammad Bahrul Huda",
    "Kami melihat Bahrul sebagai siswa yang baik dan mampu bergaul dengan teman-temannya. Ia terlihat akrab dengan Hanafi, tetapi kami berharap ia juga terus membuka komunikasi dengan teman-teman lainnya.",
    "Bahrul memiliki pembawaan yang tenang dan cukup nyaman berada dalam lingkungan yang dikenalnya. Penggunaan telepon genggam perlu lebih diatur agar tidak mengurangi kesempatan berinteraksi dan terlibat dalam kegiatan kelas.",
    "Bahrul masih memerlukan dorongan untuk berani tampil dan menyampaikan pendapat di depan kelas. Kami percaya ia memiliki pemikiran yang layak didengar dan perlu mulai memberi kesempatan kepada dirinya untuk mencoba.",
    "Bahrul dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kebersamaan dan kesantunan semakin terlihat dalam cara ia berkomunikasi dan bekerja bersama teman.",
    "Kemampuan menyampaikan pendapat akan membantu Bahrul dalam pembelajaran, praktik, dan pekerjaan. Keberanian tersebut dapat dimulai dari berbicara dalam kelompok kecil sebelum tampil di depan kelas."),
  e("Muh.Rifqi",
    "Kami melihat Rifqi sebagai siswa yang asyik, lucu, mudah bergaul, dan tidak mudah tersinggung. Tawanya dapat menular dan kehadirannya cukup disukai oleh teman-teman.",
    "Pembawaannya yang santai dan terbuka menjadi kekuatan sosial yang baik. Kami berharap ia tetap mampu mengendalikan suasana agar keceriaan tidak berubah menjadi keramaian yang mengganggu proses belajar.",
    "Rifqi dapat mengikuti pembelajaran dengan baik. Kami berharap kemampuannya membawa suasana digunakan untuk mengajak teman terlibat secara positif, bukan hanya membuat kelas semakin ramai.",
    "Rifqi dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keceriannya selalu disertai kesantunan dan kemampuan menghargai waktu serta suasana.",
    "Kemampuan membuat orang lain merasa nyaman merupakan kualitas yang berharga. Jika disertai disiplin dan kemampuan membaca situasi, Rifqi dapat menjadi pribadi yang disukai sekaligus dipercaya."),
  e("Muhamad Zainal Etta Saputra",
    "Kami melihat Zainal sebagai siswa yang asyik, seru, baik, dan bersedia membantu teman. Sikap ini menunjukkan bahwa ia memiliki kepedulian dan mampu menjadi bagian yang positif dalam kelas.",
    "Ketika belajar, Zainal terlihat cukup tenang dan tidak terlalu malu. Sikap ini merupakan dasar yang baik untuk mengembangkan kemandirian dan kepercayaan diri.",
    "Kami berharap Zainal semakin berani menggunakan ketenangannya untuk bertanya, menjawab, serta membantu kelompok. Kami melihat ada bakat dan kemampuan yang dapat terus bertumbuh jika ia memperoleh kesempatan.",
    "Zainal dapat mengikuti kegiatan keagamaan dengan baik. Kebiasaannya membantu teman merupakan nilai positif yang perlu terus dipertahankan.",
    "Zainal memiliki bekal berupa ketenangan, keramahan, dan kepedulian. Jika terus mengembangkan keterampilan dan keberanian mengambil inisiatif, ia dapat tumbuh menjadi pribadi yang dapat diandalkan."),
  e("Muhammad Adi Marliansyah",
    "Kami melihat Adi mampu membangun kerja sama dalam berbagai kegiatan bersama teman. Keikutsertaannya dalam beberapa perlombaan menunjukkan bahwa ia bersedia menjadi bagian dari perjuangan kelas.",
    "Adi menunjukkan keberanian dan kesiapan mencoba kegiatan yang berbeda. Kami berharap pengalaman tersebut terus menumbuhkan disiplin, daya juang, kemampuan mengatur waktu, dan sikap sportif.",
    "Kami memberikan apresiasi khusus kepada Adi atas keterlibatannya dalam lomba badminton, lomba memasak, dan lomba debat. Kesediaannya mengambil tiga peran merupakan kontribusi besar yang patut dihargai.",
    "Adi dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keberanian serta kemampuannya selalu disertai kerendahan hati, kejujuran, dan sikap menghargai teman.",
    "Kemauan mencoba berbagai bidang akan membantu Adi mengenali kekuatan dirinya. Jika ia terus berlatih dengan disiplin dan menyelesaikan setiap tanggung jawab dengan sungguh-sungguh, pengalaman ini akan menjadi bekal yang sangat berarti.",
    "Bulan ini Adi bersedia mewakili kelas dalam tiga kegiatan, yaitu badminton, memasak, dan debat. Kami bangga terhadap keberanian, energi, dan kesediaannya memberikan kontribusi di bidang yang berbeda."),
  e("Muhammad Daffa Azhzhahir",
    "Kami melihat Daffa sebagai siswa yang asyik, mudah bergaul, dan dapat diterima dengan baik oleh teman-temannya. Ia mampu membangun kebersamaan dengan berbagai siswa di kelas.",
    "Daffa memiliki rasa nyaman dalam pergaulan dan telah menunjukkan kesediaan mengikuti kegiatan futsal serta pramuka. Kami berharap pengalaman tersebut semakin membentuk disiplin dan tanggung jawabnya.",
    "Kami sangat mengapresiasi keterlibatan Daffa dalam Lomba Cabe atau cerdas cermat. Sebelumnya ia belum banyak memperoleh kesempatan tampil, dan partisipasi ini membuktikan bahwa ia layak diberi kepercayaan untuk mencoba.",
    "Daffa dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keramahan dan kemudahan bergaulnya terus disertai kejujuran, kerendahan hati, dan kepedulian.",
    "Kemampuan bergaul, pengalaman organisasi, olahraga, dan keberanian tampil merupakan bekal yang baik. Kami berharap Daffa terus mengambil kesempatan agar dapat menemukan kemampuan terbaiknya.",
    "Kami mengapresiasi Daffa yang bersedia mengikuti Lomba Cabe atau cerdas cermat sebagai perwakilan kelas. Keberaniannya mencoba menjadi langkah penting untuk menunjukkan kemampuan yang selama ini belum banyak terlihat."),
  e("Muhammad Fa'iz",
    "Kami melihat Fa’iz sebagai salah satu siswa yang sangat disukai di kelas. Ia asyik, seru, suka bercanda, dan mampu membuat suasana kelas menjadi lebih hidup. Kehadirannya memberi warna dalam kebersamaan kelas.",
    "Fa’iz memiliki kepercayaan diri dan keberanian mencoba berbagai kegiatan. Kami berharap keceriaan dan keberaniannya selalu disertai kemampuan menjaga waktu, mempersiapkan diri, serta tetap rendah hati.",
    "Kami memberikan apresiasi khusus kepada Fa’iz atas keterlibatannya dalam lomba memasak, menyanyi, dan debat. Kesediaannya tampil di tiga bidang berbeda menunjukkan semangat, keberanian, dan kemampuan beradaptasi yang sangat baik.",
    "Fa’iz dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kemampuannya membawa suasana terus digunakan untuk menumbuhkan kebersamaan yang sehat dan saling menghargai.",
    "Kemampuan tampil, berkomunikasi, dan membuat orang lain merasa nyaman adalah modal besar. Jika Fa’iz terus berlatih dengan disiplin dan memperdalam keterampilannya, ia dapat berkembang dalam banyak bidang.",
    "Bulan ini Fa’iz berani mengambil bagian dalam lomba memasak, menyanyi, dan debat. Kami bangga terhadap keberaniannya menunjukkan kemampuan dalam tiga kegiatan yang berbeda dan membawa nama kelas dengan penuh semangat."),
  e("Muhammad Hanafi",
    "Kami melihat Hanafi sebagai siswa yang asyik, ramah, mudah bercanda, dan tidak mudah terbawa emosi. Kepribadiannya yang unik dan lucu membuatnya cukup mudah diterima oleh teman-temannya.",
    "Kemampuan Hanafi menjaga emosi merupakan kekuatan yang baik. Kami berharap sikap santai tersebut tetap disertai kesungguhan dan disiplin ketika menjalankan tanggung jawab.",
    "Kami mengapresiasi keterlibatan Hanafi dalam lomba badminton. Kesediaannya mewakili kelas menunjukkan keberanian mencoba dan kemauan memberikan kontribusi.",
    "Hanafi dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keramahan, kesabaran, dan kemampuannya menjaga emosi terus dipertahankan.",
    "Pribadi yang tenang, ramah, dan tidak mudah marah akan mudah bekerja sama dengan orang lain. Jika disertai disiplin dan keterampilan, Hanafi akan menjadi pribadi yang bernilai dalam lingkungan kerja.",
    "Hanafi bersedia mewakili kelas dalam lomba badminton. Kami mengapresiasi keberaniannya mencoba serta menjaga semangat dan sportivitas dalam kegiatan tersebut."),
  e("Muhammad Iksan",
    "Karena kehadirannya masih terbatas, kesempatan Iksan membangun hubungan dan menjadi bagian dari kebersamaan kelas juga ikut berkurang. Kami berharap ia memperoleh dukungan untuk kembali terhubung dengan teman dan lingkungan belajar.",
    "Kehadiran di sekolah merupakan bentuk tanggung jawab terhadap diri sendiri dan masa depan. Kami berharap Iksan mulai membangun komitmen untuk hadir lebih teratur serta berkomunikasi dengan sekolah ketika menghadapi hambatan.",
    "Kami belum dapat melihat kemampuan Iksan secara utuh karena ia jarang hadir. Kami percaya ia tetap memiliki potensi, tetapi potensi tersebut membutuhkan kehadiran, kesempatan belajar, dan kemauan mencoba.",
    "Kami berharap Iksan terus memperoleh pendampingan untuk membangun kebiasaan ibadah, kedisiplinan, dan tanggung jawab dalam kehidupan sehari-hari.",
    "Setiap hari sekolah yang dilewatkan dapat menjadi kesempatan belajar yang hilang. Kami berharap Iksan tidak merasa terlambat untuk kembali. Langkah pertama yang paling penting adalah hadir, berkomunikasi, dan bersedia memulai lagi."),
  e("Muhammad Irsyad",
    "Kami melihat Irsyad sebagai siswa yang lucu, seru, dan mampu bergaul dengan teman-temannya. Saat ini pergaulannya masih dapat diperluas agar ia mengenal dan bekerja sama dengan lebih banyak teman.",
    "Irsyad masih terlihat malu dalam beberapa situasi, tetapi ia telah menunjukkan keberanian untuk tampil. Perkembangan ini patut diapresiasi dan perlu terus diberi ruang.",
    "Kami sangat mengapresiasi keterlibatan Irsyad dalam lomba debat. Kesediaannya tampil menunjukkan bahwa ia mampu melampaui rasa malu dan menggunakan keberaniannya ketika memperoleh kesempatan.",
    "Irsyad dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keberaniannya berbicara selalu disertai kesantunan dan penghargaan terhadap pendapat orang lain.",
    "Irsyad memiliki kemampuan membawa suasana dan keberanian yang mulai tumbuh. Jika terus membaca, berlatih berbicara, dan memperluas pergaulan, ia akan memiliki kemampuan komunikasi yang kuat.",
    "Irsyad berani tampil sebagai salah satu perwakilan kelas dalam lomba debat. Kami bangga melihatnya melangkah melewati rasa malu dan mencoba menyampaikan kemampuan di hadapan orang lain."),
  e("Muhammad Rifky Mirwan",
    "Kami melihat Rifky sebagai siswa yang baik, ramah, dan sopan kepada guru. Ia juga tidak pelit kepada teman dan beberapa kali bersedia berbagi, termasuk membantu akses internet melalui hotspot.",
    "Kemauan berbagi menunjukkan kepedulian dan kemurahan hati. Kami berharap Rifky tetap mampu berbagi secara bijak serta tidak merasa harus selalu memenuhi setiap permintaan orang lain.",
    "Kami berharap Rifky semakin memperluas pergaulan dan lebih aktif dalam kegiatan kelas. Sikap baik yang dimilikinya dapat menjadi kontribusi yang semakin berarti ketika ia berani terlibat.",
    "Rifky dapat mengikuti kegiatan keagamaan dengan baik. Sikap sopan dan suka berbagi merupakan nilai positif yang perlu terus dipertahankan.",
    "Keramahan, kesopanan, dan kemauan membantu akan membuat Rifky mudah dipercaya. Jika disertai keberanian berkomunikasi dan keterampilan yang baik, ia akan memiliki bekal kuat untuk masa depan."),
  e("Muhammad Rizaldi Akbar",
    "Kami melihat Rizaldi belum banyak bergaul dengan teman dan masih cenderung berada dalam lingkungan yang terbatas. Kami ingin mengenalnya lebih jauh tanpa terburu-buru memberikan penilaian terhadap dirinya.",
    "Rizaldi cukup sering terlihat tidur atau mengantuk di kelas. Kami perlu memahami apakah hal ini berkaitan dengan pola istirahat, kesehatan, kegiatan di luar sekolah, atau hal lain yang sedang dihadapinya.",
    "Ketika mengantuk, Rizaldi kehilangan banyak kesempatan untuk memahami pelajaran dan menunjukkan kemampuan. Kami berharap ia mulai memperbaiki waktu istirahat serta bersedia berbicara kepada guru apabila membutuhkan dukungan.",
    "Kami berharap Rizaldi dapat mengikuti kegiatan keagamaan dengan lebih sadar dan menggunakan waktu tersebut untuk melatih ketertiban serta pengendalian diri.",
    "Rizaldi bukanlah pribadi yang misterius; ia adalah siswa yang masih perlu didengar dan dikenali lebih dalam. Kami berharap ia mulai terbuka agar guru dapat memahami potensi dan kebutuhan dukungannya."),
  e("Muhammad Rizqi",
    "Kami melihat Rizqi, yang akrab dipanggil Entung, mampu bergaul dengan banyak teman di kelas. Ia memiliki kehadiran yang cukup kuat dalam lingkungan pertemanan.",
    "Rizqi memiliki pembawaan yang tegas. Ketegasan merupakan kekuatan apabila disertai kemampuan mendengarkan, menghargai, dan menyampaikan pendapat tanpa membuat orang lain merasa ditekan.",
    "Kami berharap Rizqi menggunakan ketegasannya untuk mengambil tanggung jawab, membantu mengarahkan kegiatan, dan memberi pengaruh yang positif kepada teman.",
    "Rizqi dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap ketegasannya terus disertai kesantunan, keadilan, dan kepedulian.",
    "Ketegasan yang matang dapat berkembang menjadi kemampuan memimpin. Jika Rizqi belajar mendengarkan dan mempertimbangkan orang lain, ia berpotensi menjadi pribadi yang dihormati, bukan hanya didengar."),
  e("Muhammad Rizqi Ramadani",
    "Kami melihat Rizqi sebagai pribadi yang unik, suka bercanda, sabar, dan tidak mudah marah. Ia dapat bergaul dengan baik bersama teman-teman sekelas.",
    "Kesabaran dan kemampuan menjaga emosi merupakan kekuatan yang penting. Kami berharap ia terus mempertahankannya sekaligus menumbuhkan rasa percaya diri.",
    "Rizqi belum banyak tampil dalam pembelajaran. Kami berharap ia mulai mengambil kesempatan kecil untuk bertanya, menjawab, atau menyampaikan pendapat agar kemampuan yang dimilikinya semakin terlihat.",
    "Rizqi dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kesabaran dan ketenangannya terus menjadi bagian dari cara ia memperlakukan orang lain.",
    "Pribadi yang sabar dan mudah bergaul akan memiliki hubungan kerja yang baik. Jika Rizqi semakin berani tampil, kekuatan tersebut akan semakin lengkap."),
  e("Muhammat Fiqri",
    "Kami melihat Fiqri masih belum banyak membangun hubungan dengan teman-temannya. Kami berharap ia mulai membuka komunikasi dan memberi kesempatan kepada orang lain untuk mengenal sisi baik dalam dirinya.",
    "Dalam beberapa kesempatan, Fiqri masih melakukan tindakan yang mengganggu kegiatan kelas dan belum selalu menerima arahan dengan baik. Kami tidak ingin memberi cap buruk kepadanya, tetapi ia perlu memahami bahwa setiap pilihan memiliki akibat bagi dirinya dan orang lain.",
    "Kami berharap Fiqri menggunakan energi dan keberaniannya untuk hal yang lebih membangun. Ia dapat memulainya dengan mengikuti arahan, menyelesaikan satu tanggung jawab dengan baik, dan berani memperbaiki kesalahan tanpa mencari alasan.",
    "Fiqri perlu terus didampingi agar kegiatan keagamaan tidak hanya diikuti sebagai rutinitas, tetapi menjadi ruang belajar mengendalikan diri, menghormati aturan, dan memperlakukan orang lain dengan baik.",
    "Kesalahan yang pernah dilakukan tidak harus menentukan masa depan Fiqri. Perubahan dapat dimulai dari keputusan sederhana yang dilakukan berulang kali. Kami percaya ia tetap memiliki kesempatan menjadi pribadi yang lebih bertanggung jawab dan dipercaya."),
  e("Najib",
    "Kami melihat Najib dapat bergaul dengan sebagian teman sekelas, tetapi lingkar pergaulannya masih terbatas. Kami berharap ia lebih terbuka membangun komunikasi dengan teman-teman lainnya.",
    "Najib cukup sering terlihat mengantuk atau tidur di kelas. Kami berharap ia mulai memperhatikan pola istirahat dan menyampaikan kepada guru apabila terdapat kondisi yang membuatnya sulit menjaga kebugaran.",
    "Ketika mengantuk, Najib kehilangan kesempatan memahami pelajaran dan terlibat dalam kegiatan. Kami berharap ia membangun kebiasaan tidur yang lebih teratur dan lebih aktif menjaga fokus selama belajar.",
    "Najib dapat mengikuti kegiatan keagamaan dengan cukup baik. Kami berharap ketertiban dan kesadaran menjaga diri juga diterapkan dalam kebiasaan istirahat serta belajar.",
    "Menjaga kesehatan dan kesiapan belajar merupakan bentuk tanggung jawab terhadap masa depan. Dengan tubuh yang lebih siap dan fokus yang lebih baik, kemampuan Najib akan lebih mudah berkembang."),
  e("Nazzarudin",
    "Kami melihat Nazzarudin sebagai siswa yang seru, baik, ramah, dan sopan. Ia mampu bergaul dengan teman-temannya serta dapat membangun hubungan yang positif.",
    "Kemampuan membaca Al-Qur’an dengan baik merupakan kekuatan yang patut diapresiasi. Kesediaannya menjadi pengajar Iqra menunjukkan keberanian, kesabaran, dan kepedulian membagikan ilmu.",
    "Kami sangat mengapresiasi keterlibatan Nazzarudin dalam QODAMTU, sebagai pengajar Iqra, serta dalam lomba badminton dan Lomba Cabe atau cerdas cermat. Kontribusinya hadir dalam bidang keagamaan, olahraga, dan pengetahuan.",
    "Nazzarudin menunjukkan kemampuan dan keterlibatan yang sangat baik dalam kegiatan keagamaan. Kami berharap ia terus menjaga keikhlasan, kerendahan hati, dan kesabaran ketika membantu orang lain belajar membaca Iqra.",
    "Kemampuan mengaji, mengajar, bergaul, dan mengikuti berbagai kegiatan menunjukkan potensi yang luas. Jika terus dikembangkan dengan disiplin, Nazzarudin dapat menjadi pribadi yang berilmu sekaligus bermanfaat bagi orang lain.",
    "Bulan ini Nazzarudin berpartisipasi dalam lomba badminton dan cerdas cermat, sekaligus terus berkontribusi dalam QODAMTU sebagai pengajar Iqra. Kami bangga atas keberanian serta kemauannya membagikan kemampuan di berbagai bidang."),
  e("Refan Shah Dianur",
    "Kami melihat Refan sebagai siswa yang pendiam dan masih bergaul dengan sebagian teman saja. Kami berharap ia perlahan membuka komunikasi dan memberi kesempatan kepada lebih banyak teman untuk mengenalnya.",
    "Pembawaan yang tenang dapat menjadi kekuatan. Kami berharap Refan tidak membiarkan rasa malu menghalanginya menyampaikan kebutuhan atau meminta bantuan ketika mengalami kesulitan.",
    "Kami ingin mendorong Refan mengambil langkah kecil untuk terlibat, seperti menjawab dalam kelompok, membantu praktik, atau menyampaikan satu pertanyaan.",
    "Refan dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kebiasaan tersebut menumbuhkan rasa percaya diri dan kepedulian kepada lingkungan.",
    "Dunia kerja tidak mengharuskan Refan menjadi orang yang paling banyak berbicara, tetapi ia perlu mampu berkomunikasi dan bekerja sama. Kemampuan tersebut dapat dilatih secara bertahap."),
  e("Reno Gani Wardana",
    "Kami melihat Reno sebagai siswa yang baik dan memiliki kesempatan membangun hubungan yang lebih luas. Saat ini ia masih terlihat pendiam dan malu membuka komunikasi.",
    "Rasa malu bukanlah kekurangan, tetapi Reno perlu belajar agar rasa tersebut tidak menghalangi kemampuan dirinya untuk terlihat.",
    "Kami berharap Reno mulai berani bertanya, mencoba, dan mengambil peran kecil dalam kelompok. Kepercayaan diri akan tumbuh setelah keberanian digunakan, bukan sebelum mencoba.",
    "Reno dapat mengikuti kegiatan keagamaan dengan baik dan tertib. Kami berharap ketenangan tersebut menjadi dasar untuk membangun karakter yang kuat.",
    "Reno memiliki kesempatan berkembang menjadi pribadi yang tenang dan dapat diandalkan. Ia perlu mulai menunjukkan kemampuan agar orang lain dapat mengenali potensi yang dimilikinya."),
  e("Riyan Saputra",
    "Kami melihat pergaulan Riyan di kelas masih perlu diperluas. Kami berharap ia lebih terbuka menyapa, bekerja sama, dan mengenal teman-temannya secara lebih dekat.",
    "Riyan telah menunjukkan keberanian untuk tampil dan mengikuti kegiatan pramuka. Pengalaman tersebut membuktikan bahwa ia mampu mengambil peran ketika memperoleh kesempatan.",
    "Keterlibatan dalam pramuka dan keberanian tampil merupakan hal positif. Kami berharap kemampuan tersebut juga digunakan untuk lebih aktif dalam kegiatan kelas dan membantu membangun kekompakan.",
    "Kami mengapresiasi Riyan yang dalam beberapa kesempatan bersedia mengumandangkan azan. Kesediaannya mengambil peran dalam kegiatan ibadah merupakan kebiasaan positif yang perlu terus didukung.",
    "Keberanian tampil, pengalaman organisasi, dan kesediaan menjadi muazin merupakan bekal kepemimpinan. Jika Riyan memperluas pergaulan dan menjaga konsistensi, potensinya akan semakin berkembang.",
    "Beberapa kali Riyan bersedia mengumandangkan azan dalam kegiatan ibadah. Kami mengapresiasi keberaniannya mengambil peran dan berharap kebiasaan baik ini terus dipertahankan."),
  e("Saifullah Hidayat",
    "Kami melihat Saifullah memiliki energi besar dan senang bermain bersama teman. Kami berharap ia semakin mampu memahami batas agar permainannya tidak mengganggu kenyamanan atau tanggung jawab orang lain.",
    "Dalam beberapa kesempatan, Saifullah masih melakukan tindakan yang kurang sesuai dengan aturan kelas. Kami tidak ingin memberinya cap buruk, tetapi ia perlu belajar bahwa kedewasaan terlihat dari kemampuan mengendalikan diri dan memperbaiki kesalahan.",
    "Energi Saifullah dapat menjadi kekuatan apabila diarahkan kepada kegiatan praktik, olahraga, atau tanggung jawab yang jelas. Kami berharap ia memperoleh kesempatan membuktikan bahwa dirinya mampu menyelesaikan tugas dengan baik.",
    "Saifullah perlu terus dibimbing agar kegiatan keagamaan menjadi ruang untuk berlatih tertib, tenang, dan menghormati orang lain.",
    "Saifullah selalu memiliki kesempatan berubah. Jika ia belajar mengarahkan energi, menerima arahan, dan bertanggung jawab atas tindakannya, ia dapat tumbuh menjadi pribadi yang kuat serta dipercaya."),
  e("Surya Akbar",
    "Karena kehadirannya masih terbatas, kesempatan Surya membangun hubungan dengan teman dan guru juga ikut berkurang. Kami berharap ia mulai kembali terhubung dengan lingkungan sekolah secara bertahap.",
    "Surya perlu membangun kembali kejujuran dan keterbukaan kepada orang tua maupun sekolah. Ketika menghadapi kesulitan, menyampaikan keadaan sebenarnya akan lebih membantu daripada menutupinya.",
    "Kami belum dapat melihat kemampuan Surya secara utuh karena ia jarang hadir. Kami percaya ia memiliki potensi, tetapi potensi tersebut membutuhkan kehadiran, proses belajar, dan kemauan menerima bantuan.",
    "Kami berharap Surya terus didampingi untuk membangun kebiasaan ibadah, kejujuran, dan tanggung jawab. Perubahan perlu dimulai dari kesediaan mengakui keadaan dan mengambil langkah perbaikan.",
    "Orang tua Surya memiliki harapan agar ia dapat sekolah dan belajar dengan baik. Harapan tersebut bukan semata-mata tekanan, tetapi bentuk keinginan agar masa depannya tetap terbuka. Surya belum terlambat untuk kembali hadir dan memperbaiki kebiasaan."),
  e("Tirta Abraham",
    "Kami melihat Tirta memiliki kesempatan membangun hubungan yang baik dan menjadi bagian dari kebersamaan kelas. Kami berharap ia terus belajar bekerja sama dan menghargai perbedaan.",
    "Tirta memiliki potensi yang dapat berkembang melalui disiplin, konsistensi, dan keberanian menerima pengalaman baru.",
    "Kami berharap Tirta lebih aktif bertanya, mencoba kegiatan praktik, dan mengambil tanggung jawab dalam kelompok agar kemampuannya semakin terlihat.",
    "Tirta dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kejujuran, tanggung jawab, dan kepedulian terus menjadi bagian dari kesehariannya.",
    "Kebiasaan belajar dan menyelesaikan tanggung jawab hari ini akan membentuk kesiapan Tirta menghadapi dunia kerja pada masa depan."),
  e("Vallen Putra Ardian",
    "Karena kehadirannya masih terbatas, kesempatan Vallen membangun hubungan dengan teman-teman kelas juga menjadi lebih sedikit. Kami berharap ia tetap memperoleh perhatian dan tidak merasa terputus dari lingkungan sekolah.",
    "Kami memahami bahwa Vallen bekerja dan mungkin sedang menjalankan tanggung jawab yang tidak ringan. Pengalaman bekerja dapat membentuk kemandirian, tetapi pendidikan tetap perlu dijaga agar pilihan masa depannya tidak semakin sempit.",
    "Kami belum dapat melihat kemampuan Vallen secara utuh karena ia jarang hadir. Kami berharap sekolah, keluarga, dan Vallen dapat mencari pola yang lebih memungkinkan agar ia tetap belajar serta menyelesaikan pendidikannya.",
    "Kami berharap Vallen terus menjaga ibadah, kejujuran, kesehatan, dan tanggung jawab di tengah kegiatan bekerja. Ia juga perlu belajar meminta dukungan ketika beban yang dijalani terasa terlalu berat.",
    "Pengalaman bekerja dapat menjadi bekal, tetapi ijazah dan keterampilan yang diperoleh di sekolah akan membuka lebih banyak pilihan. Kami berharap Vallen tidak merasa harus menjalani semuanya sendirian dan bersedia berkomunikasi untuk menemukan jalan terbaik."),
];

async function pastikanElemen(kode: string, label: string, deskripsi: string, dibuatOleh: string) {
  const [ada] = await db.select({ id: elemenKustom.id }).from(elemenKustom).where(eq(elemenKustom.kode, kode)).limit(1);
  if (!ada) await db.insert(elemenKustom).values({ kode, label, deskripsi, dibuatOleh, aktif: true });
}

async function main() {
  if (data.length !== 33 || new Set(data.map((x) => x.nama)).size !== 33) throw new Error("Data seed harus berisi 33 siswa unik.");
  const [aktif] = await db.select({ id: tahunAjaran.id, nama: tahunAjaran.nama }).from(tahunAjaran).where(eq(tahunAjaran.aktif, true)).limit(1);
  if (!aktif) throw new Error("Tidak ada tahun ajaran aktif.");
  const [targetKelas] = await db.select({ id: kelas.id, nama: kelas.nama, waliKelasId: kelas.waliKelasId }).from(kelas).where(and(eq(kelas.tahunAjaranId, aktif.id), ilike(kelas.nama, NAMA_KELAS))).limit(1);
  if (!targetKelas) throw new Error(`Kelas ${NAMA_KELAS} tidak ditemukan.`);
  let penulisId = targetKelas.waliKelasId;
  if (!penulisId) {
    const [admin] = await db.select({ id: users.id }).from(users).where(and(eq(users.role, "admin"), eq(users.aktif, true))).limit(1);
    penulisId = admin?.id ?? null;
  }
  if (!penulisId) throw new Error("Wali kelas atau admin aktif tidak ditemukan.");
  await pastikanElemen(IBADAH, "Kesadaran Beribadah dan Bermuamalah", "Kesadaran menjalankan ibadah dan menerapkan akhlak baik dalam hubungan dengan sesama.", penulisId);
  await pastikanElemen(ARAH, "Arah Perkembangan & Masa Depan", "Motivasi yang menghubungkan kebiasaan hari ini dengan potensi dan masa depan siswa.", penulisId);
  const daftar = await db.select({ id: siswa.id, nama: siswa.nama }).from(siswa).where(and(eq(siswa.kelasId, targetKelas.id), eq(siswa.aktif, true)));
  const byNama = new Map(daftar.map((s) => [s.nama.toLocaleLowerCase("id-ID"), s]));
  let ditambahkan = 0, diperbarui = 0;
  const finalDilindungi: string[] = [], tidakDitemukan: string[] = [];
  for (const entri of data) {
    const target = byNama.get(entri.nama.toLocaleLowerCase("id-ID"));
    if (!target) { tidakDitemukan.push(entri.nama); continue; }
    const [existing] = await db.select({ id: raporJiwa.id, status: raporJiwa.status }).from(raporJiwa).where(and(eq(raporJiwa.siswaId, target.id), eq(raporJiwa.bulan, BULAN), eq(raporJiwa.tahun, TAHUN))).limit(1);
    if (existing?.status === "final") { finalDilindungi.push(entri.nama); continue; }
    const items = (id: string) => [
      { raporJiwaId: id, elemen: "relasi_sosial", teksPositif: entri.relasi, teksDukungan: null, urutan: 0 },
      { raporJiwaId: id, elemen: "sikap_karakter", teksPositif: entri.sikap, teksDukungan: null, urutan: 1 },
      { raporJiwaId: id, elemen: "partisipasi", teksPositif: entri.partisipasi, teksDukungan: null, urutan: 2 },
      { raporJiwaId: id, elemen: IBADAH, teksPositif: entri.ibadah, teksDukungan: null, urutan: 3 },
      { raporJiwaId: id, elemen: ARAH, teksPositif: entri.arah, teksDukungan: null, urutan: 4 },
    ];
    if (existing) {
      await db.batch([
        db.update(raporJiwa).set({ momenSpesifik: entri.momen ?? "", status: "draft", finalizedAt: null, ditulisOleh: penulisId, updatedAt: new Date() }).where(eq(raporJiwa.id, existing.id)),
        db.delete(raporJiwaItem).where(eq(raporJiwaItem.raporJiwaId, existing.id)),
        db.insert(raporJiwaItem).values(items(existing.id)),
      ]);
      diperbarui++;
    } else {
      const [rapor] = await db.insert(raporJiwa).values({ siswaId: target.id, bulan: BULAN, tahun: TAHUN, momenSpesifik: entri.momen ?? "", status: "draft", ditulisOleh: penulisId }).returning({ id: raporJiwa.id });
      try { await db.insert(raporJiwaItem).values(items(rapor.id)); ditambahkan++; }
      catch (error) { await db.delete(raporJiwa).where(eq(raporJiwa.id, rapor.id)); throw error; }
    }
  }
  const [hasil] = await db.select({ jumlah: sql<number>`count(*)::int` }).from(raporJiwa).innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId)).where(and(eq(siswa.kelasId, targetKelas.id), eq(raporJiwa.bulan, BULAN), eq(raporJiwa.tahun, TAHUN)));
  console.log(JSON.stringify({ kelas: targetKelas.nama, tahunAjaran: aktif.nama, periode: `${BULAN}/${TAHUN}`, ditambahkan, diperbarui, finalDilindungi, tidakDitemukan, totalEntriPeriodeDiServer: hasil?.jumlah ?? 0 }, null, 2));
}

main().catch((error) => { console.error(error); process.exit(1); });
