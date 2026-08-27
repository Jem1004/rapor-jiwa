/** Seed Rapor Jiwa X TKRO 1, Agustus 2026 — hasil pengamatan bersama guru. */
import { config } from "dotenv";
import { and, eq, ilike, sql } from "drizzle-orm";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

import { db } from "../lib/db";
import { elemenKustom, kelas, raporJiwa, raporJiwaItem, siswa, tahunAjaran, users } from "../lib/db/schema";

const BULAN = 8;
const TAHUN = 2026;
const NAMA_KELAS = "X TKRO 1";
const IBADAH = "k_kesadaran_beribadah_dan_bermuamalah";
const ARAH = "k_arah_perkembangan_masa_depan";

type Entri = {
  nama: string;
  relasi: string;
  sikap: string;
  partisipasi: string;
  ibadah: string;
  arah: string;
  momen?: string;
};

const data: Entri[] = [
  {
    nama: "Achmad Arya",
    relasi: "Kami melihat Arya sebagai pribadi yang ramah, sopan, dan peduli kepada teman-temannya. Kepedulian ini merupakan bekal penting untuk membangun kepercayaan, bekerja dalam tim, dan menciptakan lingkungan yang membuat orang lain merasa dihargai.",
    sikap: "Arya menunjukkan rasa ingin tahu dan kepedulian yang baik terhadap kegiatan belajar. Kebiasaannya menanyakan kehadiran guru menunjukkan bahwa ia memiliki perhatian terhadap proses pembelajaran. Kami berharap rasa ingin tahu ini terus dijaga dan dikembangkan menjadi kebiasaan belajar yang mandiri.",
    partisipasi: "Kami mengapresiasi perhatian Arya terhadap pembelajaran dan keinginannya agar kegiatan kelas dapat berjalan. Kami berharap ia tidak hanya menunggu proses belajar dimulai, tetapi juga semakin aktif bertanya, berdiskusi, dan membantu membangun suasana belajar yang positif.",
    ibadah: "Arya dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap sikap sopan dan perhatiannya kepada teman terus tumbuh sebagai bagian dari kebiasaan beribadah dan memperlakukan sesama dengan baik.",
    arah: "Rasa ingin tahu, kesopanan, dan kepedulian Arya merupakan bekal penting bagi masa depannya. Jika terus disertai kedisiplinan dan keberanian mengambil inisiatif, kami percaya Arya dapat tumbuh menjadi pribadi yang dapat dipercaya.",
  },
  {
    nama: "Adi",
    relasi: "Kami melihat Adi sebagai pribadi yang baik, ramah, dan mampu membangun kebersamaan dengan teman-temannya. Kami berharap keramahan ini juga selalu hadir dalam pilihan kata yang digunakan ketika berbicara maupun bercanda.",
    sikap: "Adi perlu terus belajar menyadari bahwa perkataan dapat meninggalkan kesan yang panjang bagi orang lain. Kami tidak ingin mengurangi keceriaan dan spontanitasnya, tetapi berharap ia semakin mampu memilih kata yang baik agar tidak menimbulkan kesalahpahaman atau melukai perasaan teman.",
    partisipasi: "Kami sangat mengapresiasi keberanian Adi mengikuti lomba badminton. Kesediaannya membawa nama kelas menunjukkan bahwa ia mau mengambil peran dan menghadapi tantangan. Semangat tersebut dapat terus dibawa ke pembelajaran dan kegiatan positif lainnya.",
    ibadah: "Adi dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai ibadah semakin terlihat melalui kesantunan berbicara, kemampuan menjaga perasaan orang lain, kejujuran, dan sportivitas.",
    arah: "Kemampuan bergaul dan keberanian Adi merupakan bekal yang baik bagi masa depannya. Jika ia mampu menjaga tutur kata dan membangun kebiasaan komunikasi yang sehat, ia akan lebih mudah memperoleh kepercayaan dalam pertemanan maupun dunia kerja.",
    momen: "Kami bangga Adi bersedia mewakili kelas dalam lomba badminton. Keberaniannya tampil dan mencoba merupakan pengalaman yang patut dihargai, terlepas dari hasil akhir perlombaan.",
  },
  {
    nama: "Adip Zainul Mutaqim",
    relasi: "Kami melihat Adip sebagai pribadi yang ramah, menyenangkan, dan murah senyum. Kehadirannya dapat membuat interaksi terasa lebih ringan dan nyaman. Kami berharap keramahan ini terus dipertahankan dan dibagikan kepada lebih banyak orang.",
    sikap: "Sikap mudah tersenyum dan menyenangkan merupakan kekuatan yang baik. Kami berharap Adip terus mengembangkan tanggung jawab, kedisiplinan, dan kesungguhan agar keramahan tersebut juga disertai karakter yang kuat dan dapat dipercaya.",
    partisipasi: "Kami ingin mendorong Adip agar semakin berani mengambil peran dalam kegiatan kelas. Kemampuannya membangun suasana yang menyenangkan dapat menjadi kontribusi positif apabila disertai keberanian menyampaikan gagasan dan membantu kegiatan bersama.",
    ibadah: "Kami berharap Adip memberikan perhatian yang lebih konsisten terhadap ibadah, bukan hanya ketika berada di sekolah, tetapi juga dalam kehidupan sehari-hari di luar sekolah. Kebiasaan yang dilakukan dengan kesadaran pribadi akan menjadi penuntun ketika tidak ada guru yang mengingatkan.",
    arah: "Keramahan akan membuat Adip mudah diterima, sedangkan tanggung jawab dan konsistensi akan membuatnya dipercaya. Perpaduan keduanya merupakan bekal penting untuk masa depan.",
  },
  {
    nama: "Agus Rahman",
    relasi: "Kami melihat Agus sebagai siswa yang lucu dan menyenangkan. Kehadirannya dapat membawa keceriaan dalam lingkungan kelas. Kami berharap humornya selalu digunakan untuk membangun suasana yang sehat dan membuat orang lain merasa nyaman.",
    sikap: "Di balik pembawaannya yang menyenangkan, Agus masih terlihat sedikit malu ketika perlu menampilkan diri. Kami berharap ia tidak membiarkan rasa malu menutupi kemampuan yang dimilikinya.",
    partisipasi: "Kami ingin memberi Agus lebih banyak ruang untuk berbicara, mencoba, dan tampil secara bertahap. Keberanian tidak harus muncul sekaligus; keberanian dapat dimulai dari satu pertanyaan, satu pendapat, atau satu kesediaan mengambil peran kecil.",
    ibadah: "Agus dapat mengikuti kegiatan keagamaan dengan cukup baik. Kami berharap keceriaan yang dimilikinya terus disertai sikap santun, mampu menjaga suasana, dan menghormati orang lain.",
    arah: "Kemampuan membawa keceriaan adalah kekuatan sosial yang berharga. Jika Agus menggabungkannya dengan rasa percaya diri dan keberanian berbicara, ia akan memiliki kemampuan komunikasi yang bermanfaat bagi pendidikan maupun pekerjaannya kelak.",
  },
  {
    nama: "Ahmad Nur Ilham",
    relasi: "Kami melihat Ilham sebagai pribadi yang baik dan menyenangkan. Saat ini ia masih cukup malu dalam beberapa situasi dan belum selalu nyaman membuka diri kepada lingkungan yang lebih luas. Kami berharap ia perlahan berani mengenal lebih banyak teman.",
    sikap: "Kami memberikan apresiasi khusus kepada Ilham karena di luar sekolah ia bersedia bekerja dan membantu orang tuanya. Sikap tersebut menunjukkan kerja keras, kepedulian, dan tanggung jawab yang tidak selalu terlihat di dalam kelas.",
    partisipasi: "Di sekolah, Ilham perlu terus didorong untuk lebih berani mencoba hal baru, tampil, dan menyampaikan kemampuan yang dimilikinya. Pengalaman membantu orang tua membuktikan bahwa ia sebenarnya memiliki ketangguhan dan kemampuan menjalankan tanggung jawab.",
    ibadah: "Ilham dapat mengikuti kegiatan keagamaan dengan baik. Sikap membantu orang tua juga merupakan bentuk tanggung jawab dan bakti yang patut dihargai. Kami berharap kebiasaan baik ini terus dijaga dengan tulus.",
    arah: "Kerja keras Ilham merupakan modal yang sangat penting bagi masa depan. Jika keberanian dan kemampuan berkomunikasinya terus berkembang, pengalaman hidup yang dimilikinya dapat membentuknya menjadi pribadi yang mandiri dan kuat.",
  },
  {
    nama: "Ahmad Zaini Naim",
    relasi: "Kami melihat Ahmad sebagai pribadi yang menyenangkan, seru, ramah, dan percaya diri. Ia mampu membawa energi yang hidup dalam pergaulan bersama teman-temannya.",
    sikap: "Konsistensi Ahmad hadir di sekolah menunjukkan kebiasaan disiplin yang baik. Kami mengapresiasi tingkat kehadirannya dan berharap kedisiplinan tersebut terus disertai kesungguhan mengikuti pembelajaran.",
    partisipasi: "Kepercayaan diri Ahmad dapat menjadi kekuatan dalam kegiatan kelas. Kami berharap ia semakin mampu menggunakan keberaniannya untuk bertanya, berdiskusi, dan membantu teman yang membutuhkan.",
    ibadah: "Ahmad dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap ia semakin berhati-hati ketika bercanda dan berbicara agar keceriaannya tidak tanpa sengaja menyinggung orang lain.",
    arah: "Kehadiran yang konsisten, keramahan, dan rasa percaya diri merupakan modal kuat. Jika Ahmad mampu mengendalikan perkataan dan menjaga fokus belajar, ia akan tumbuh menjadi pribadi yang menyenangkan sekaligus dipercaya.",
  },
  {
    nama: "Bagus Krisdianto",
    relasi: "Kami melihat Bagus mampu menjadi bagian dari pertemanan kelas. Kami berharap ia semakin terbuka bekerja sama dan membangun komunikasi dengan lebih banyak teman.",
    sikap: "Bagus memiliki potensi yang dapat berkembang melalui disiplin dan kemauan mencoba. Kami berharap ia tidak cepat meragukan kemampuan dirinya.",
    partisipasi: "Kami ingin mendorong Bagus agar lebih aktif bertanya, terlibat dalam kegiatan kelompok, dan menunjukkan kemampuan yang dimilikinya.",
    ibadah: "Bagus dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kebiasaan tersebut tercermin melalui tanggung jawab, kesantunan, dan kepedulian.",
    arah: "Keberanian mencoba akan membantu Bagus menemukan kemampuan dan bidang yang ingin dikembangkan.",
  },
  {
    nama: "Daffa Salman Zhafir",
    relasi: "Kami melihat Daffa sebagai siswa yang ramah, lucu, dan mampu membawa suasana menyenangkan. Kami berharap ia semakin terbuka membangun pertemanan yang lebih luas dan tidak hanya berada dalam lingkungan yang sudah dikenalnya.",
    sikap: "Daffa masih perlu menumbuhkan rasa percaya diri dan keberanian mencoba hal baru. Kami berharap ia tidak terburu-buru merasa bahwa dirinya belum mampu sebelum benar-benar memberikan kesempatan kepada dirinya untuk belajar.",
    partisipasi: "Kami sangat mengapresiasi keterlibatan Daffa dalam Lomba Cabe atau cerdas cermat. Kesediaannya mengikuti kegiatan tersebut menunjukkan bahwa ia memiliki keberanian dan potensi yang dapat terus dikembangkan.",
    ibadah: "Daffa dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kebiasaan ini terus membentuk sikap rendah hati, jujur, dan menghargai kemampuan orang lain.",
    arah: "Masa sekolah merupakan kesempatan untuk menemukan potensi dan bidang yang disukai. Kami berharap Daffa berani mencoba lebih banyak pengalaman agar dapat mengenali kemampuan yang kelak ingin ia tekuni.",
    momen: "Daffa bersedia mewakili kelas dalam Lomba Cabe atau cerdas cermat. Kami bangga atas keberaniannya mencoba, menggunakan pengetahuan yang dimiliki, dan mengambil bagian dalam kegiatan sekolah.",
  },
  {
    nama: "Dika Hardiansyah",
    relasi: "Kami melihat Dika sebagai pribadi yang baik dan ramah. Ia memiliki dasar yang positif untuk membangun relasi dan bekerja sama dengan orang lain.",
    sikap: "Saat ini Dika sudah menunjukkan keberanian untuk tampil dalam beberapa kesempatan. Kami mengapresiasi perkembangan tersebut karena keberanian tumbuh melalui latihan, bukan muncul dengan sendirinya.",
    partisipasi: "Kami berharap Dika terus mencoba hal-hal baru yang positif dan menyenangkan. Melalui pengalaman yang beragam, ia dapat mengenali minat, kemampuan, dan bidang yang benar-benar membuatnya bersemangat.",
    ibadah: "Dika dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keramahan dan kebaikannya terus diperkuat oleh kebiasaan ibadah, rasa tanggung jawab, dan kepedulian kepada sesama.",
    arah: "Keberanian Dika yang mulai tumbuh perlu terus dijaga. Semakin banyak pengalaman positif yang dicoba, semakin besar kesempatan baginya menemukan jati diri dan arah masa depan yang sesuai dengan potensinya.",
  },
  {
    nama: "Hurairah",
    relasi: "Kami melihat Hurairah dapat membangun hubungan yang baik dan memiliki ruang untuk memperluas pertemanan.",
    sikap: "Kami berharap ia semakin mandiri, konsisten, dan tidak mudah menyerah ketika menghadapi kesulitan.",
    partisipasi: "Pendapat Hurairah memiliki nilai; kami ingin mendorongnya agar lebih berani menyampaikan gagasan.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan tertib dan diharapkan terus menjaga sikap saling menghormati.",
    arah: "Kemandirian dan kemampuan berkomunikasi akan menjadi bekal penting dalam pendidikan kejuruan dan dunia kerja.",
  },
  {
    nama: "Ibnul Novan Zauzi Herta",
    relasi: "Kami melihat Ibnul mampu menyesuaikan diri dalam lingkungan kelas dan dapat terus mengembangkan kerja sama.",
    sikap: "Ia memiliki kesempatan menumbuhkan rasa percaya diri melalui tanggung jawab yang diselesaikan dengan konsisten.",
    partisipasi: "Kami berharap Ibnul lebih berani mengambil peran dan tidak takut mencoba meskipun hasilnya belum sempurna.",
    ibadah: "Ia dapat mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga kejujuran dan kesantunan.",
    arah: "Kebiasaan menyelesaikan tanggung jawab dengan baik akan membantu Ibnul memperoleh kepercayaan di masa depan.",
  },
  {
    nama: "Irfan efendi",
    relasi: "Kami melihat Irfan mampu menjadi bagian dari kebersamaan kelas dan memiliki potensi membangun hubungan yang positif.",
    sikap: "Kami berharap ia terus mengembangkan kedisiplinan, ketelitian, dan kemauan memperbaiki diri.",
    partisipasi: "Irfan perlu memperoleh lebih banyak ruang untuk bertanya dan mengambil inisiatif dalam kegiatan praktik maupun teori.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik dan diharapkan menerapkan nilai tanggung jawab dalam keseharian.",
    arah: "Ketelitian dan inisiatif merupakan kualitas penting dalam bidang otomotif dan dunia kerja.",
  },
  {
    nama: "Jordi oktafian",
    relasi: "Kami melihat Jordi dapat berinteraksi dengan teman dan perlu terus membangun komunikasi yang saling menghargai.",
    sikap: "Ia memiliki potensi yang dapat tumbuh melalui konsistensi dan keberanian menerima masukan.",
    partisipasi: "Kami berharap Jordi lebih aktif terlibat, mengajukan pertanyaan, dan mencoba berbagai tanggung jawab.",
    ibadah: "Ia dapat mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga tutur kata dan perilaku.",
    arah: "Kemauan belajar dari masukan akan membantu Jordi berkembang menjadi pribadi yang matang dan profesional.",
  },
  {
    nama: "Khalikin Nur Rezqi",
    relasi: "Kami melihat Khalikin mampu menjadi bagian dari kebersamaan dan bekerja dengan teman dalam kegiatan yang berbeda. Kami berharap ia terus menjaga sikap saling mendukung dan terbuka terhadap masukan.",
    sikap: "Khalikin menunjukkan keberanian yang baik dengan mengikuti perlombaan menyanyi dan badminton. Keterlibatan dalam dua bidang berbeda menunjukkan bahwa ia bersedia mencoba dan tidak membatasi dirinya pada satu kemampuan saja.",
    partisipasi: "Kami sangat mengapresiasi Khalikin yang bersedia tampil dalam Lomba Voice Mutu dan ikut dalam lomba badminton. Keberaniannya memberi kontribusi dalam bidang seni dan olahraga merupakan hal yang patut dibanggakan.",
    ibadah: "Khalikin dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap rasa percaya diri dan kemampuan yang dimilikinya terus disertai kerendahan hati, sportivitas, dan sikap menghargai orang lain.",
    arah: "Keberanian mengeksplorasi berbagai kemampuan akan membantu Khalikin menemukan potensi terbaiknya. Kami berharap ia terus berlatih dengan disiplin dan tidak takut mengembangkan bakat yang membuatnya bertumbuh.",
    momen: "Khalikin berani tampil menyanyi dalam Lomba Voice Mutu sekaligus berpartisipasi dalam lomba badminton. Kami bangga melihat keberaniannya menunjukkan kemampuan di dua bidang yang berbeda.",
  },
  {
    nama: "Khoirul Hanam",
    relasi: "Kami melihat Khoirul mampu membangun relasi dan memiliki kesempatan menjadi teman yang dapat diandalkan.",
    sikap: "Kami berharap ia semakin bertanggung jawab, mandiri, dan berani mengambil keputusan yang baik.",
    partisipasi: "Kemampuan Khoirul dapat semakin terlihat apabila ia aktif mencoba dan terlibat dalam kegiatan kelas.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan tertib dan diharapkan terus menjaga kepedulian kepada sesama.",
    arah: "Sikap dapat diandalkan merupakan modal besar untuk memperoleh kepercayaan di dunia kerja.",
  },
  {
    nama: "Muhamad Arsyad Al-Patih",
    relasi: "Kami melihat Arsyad mampu menjadi bagian dari lingkungan kelas dan dapat memperluas kerja sama dengan teman.",
    sikap: "Ia memiliki potensi untuk tumbuh melalui ketekunan, disiplin, dan keyakinan terhadap kemampuan diri.",
    partisipasi: "Kami ingin mendorong Arsyad agar lebih berani menunjukkan gagasan dan keterampilannya.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga kejujuran dan tanggung jawab.",
    arah: "Ketekunan dalam belajar akan membantu Arsyad membangun keterampilan yang dapat menjadi bekal kemandirian.",
  },
  {
    nama: "Muhammad Fhajri",
    relasi: "Kami melihat Fhajri mampu menjadi bagian dari kerja sama dan berbagi peran dengan teman. Kami berharap ia terus mengembangkan kemampuan mendengarkan, menyampaikan gagasan, dan menyelesaikan perbedaan dengan baik.",
    sikap: "Keikutsertaan Fhajri dalam perlombaan menunjukkan kesiapan menerima tantangan. Kami mengapresiasi keberaniannya dan berharap pengalaman tersebut memperkuat ketelitian serta kepercayaan dirinya.",
    partisipasi: "Kami sangat menghargai kesediaan Fhajri mengikuti lomba memasak. Keikutsertaannya merupakan kontribusi nyata bagi kelas, terlepas dari hasil akhir yang diperoleh.",
    ibadah: "Fhajri dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kesabaran, kebersamaan, dan sikap saling membantu terus hadir dalam kesehariannya.",
    arah: "Pengalaman perlombaan mengajarkan bahwa hasil yang baik lahir dari persiapan dan kerja sama. Kebiasaan ini akan menjadi bekal berharga bagi pendidikan maupun pekerjaan Fhajri nanti.",
    momen: "Fhajri bekerja bersama Repan dalam lomba memasak sebagai perwakilan kelas. Kami bangga melihat kesediaannya mempersiapkan diri dan menunjukkan hasil kerja mereka.",
  },
  {
    nama: "Muhammad Ilham",
    relasi: "Kami melihat Muhammad Ilham dapat berinteraksi dan membangun kebersamaan dengan teman.",
    sikap: "Kami berharap ia semakin konsisten menjalankan tanggung jawab dan berani memperbaiki kekurangan.",
    partisipasi: "Ia perlu terus didorong untuk bertanya, mencoba, dan mengambil bagian dalam pekerjaan kelompok.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik dan diharapkan menerapkan sikap santun dalam keseharian.",
    arah: "Konsistensi akan membuat kemampuan Muhammad Ilham berkembang dan lebih mudah dipercaya.",
  },
  {
    nama: "Muhammad Maulana",
    relasi: "Kami melihat Maulana dapat menjadi bagian dari pertemanan kelas dan memiliki ruang memperluas komunikasi.",
    sikap: "Kami berharap ia semakin percaya diri, mandiri, dan tidak mudah menyerah dalam proses belajar.",
    partisipasi: "Kami ingin Maulana lebih berani menunjukkan keterampilan dan mengambil inisiatif.",
    ibadah: "Ia dapat mengikuti kegiatan keagamaan dengan tertib serta menjaga nilai kebaikan kepada sesama.",
    arah: "Keberanian mencoba akan membantu Maulana menemukan keterampilan yang paling ingin dikembangkan.",
  },
  {
    nama: "Muhammad Muhajir Annaqib",
    relasi: "Kami melihat Muhajir mampu berada dalam kebersamaan dan dapat mengembangkan komunikasi yang lebih terbuka.",
    sikap: "Ia memiliki kesempatan menjadi semakin disiplin dan bertanggung jawab terhadap pilihannya.",
    partisipasi: "Kami berharap Muhajir lebih aktif dalam pembelajaran dan tidak ragu meminta penjelasan ketika belum memahami.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik dan diharapkan menjaga kesantunan serta kejujuran.",
    arah: "Kebiasaan bertanya dan belajar sampai memahami akan membantu Muhajir menguasai keterampilan secara mendalam.",
  },
  {
    nama: "Muhammad Rasya",
    relasi: "Kami melihat Rasya dapat membangun hubungan yang baik dan memiliki kesempatan menjadi teman yang mendukung.",
    sikap: "Kami berharap ia terus mengembangkan rasa tanggung jawab dan kemampuan mengendalikan diri.",
    partisipasi: "Rasya dapat semakin berkembang melalui keberanian menyampaikan pendapat dan mencoba peran baru.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik serta diharapkan memperkuat sikap peduli kepada sesama.",
    arah: "Kemampuan menjaga diri dan bekerja bersama orang lain akan sangat dibutuhkan dalam lingkungan profesional.",
  },
  {
    nama: "Nazril Putra Pratama",
    relasi: "Kami melihat Nazril mampu bekerja sama dan membangun komunikasi dengan teman dalam kegiatan yang membutuhkan keberanian berbicara. Kami berharap ia terus belajar mendengarkan sebelum merespons dan menghargai perbedaan pendapat.",
    sikap: "Keikutsertaan Nazril dalam perlombaan menunjukkan rasa percaya diri dan kesiapan menghadapi tantangan. Kami berharap ia terus mengembangkan kemampuan mengendalikan emosi serta menyusun pemikiran dengan tenang.",
    partisipasi: "Kami sangat mengapresiasi keterlibatan Nazril dalam Lomba Ngotot atau debat. Kesediaannya tampil menjadi bentuk kontribusi yang berarti bagi kelas dan menunjukkan keberanian menggunakan kemampuan berpikirnya.",
    ibadah: "Nazril dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keberaniannya berpendapat selalu didasari kesantunan, kejujuran, dan penghargaan terhadap orang lain.",
    arah: "Kemampuan berbicara dan mempertahankan gagasan akan berguna dalam pendidikan maupun pekerjaan. Kemampuan tersebut akan semakin kuat jika Nazril juga tekun membaca, mendengarkan, dan membangun argumentasi berdasarkan pengetahuan.",
    momen: "Nazril berani mewakili kelas dalam lomba debat bersama Rizki Alfiansyah. Kami bangga atas kesediaannya tampil, menyampaikan argumentasi, dan menghadapi perbedaan pandangan dalam kegiatan tersebut.",
  },
  {
    nama: "Nizam Rizqy Marveliyanto",
    relasi: "Kami melihat Nizam mampu menjadi bagian dari pertemanan dan dapat terus mengembangkan kerja sama.",
    sikap: "Ia memiliki potensi yang dapat tumbuh melalui ketekunan serta kemauan menerima arahan.",
    partisipasi: "Kami ingin mendorong Nizam agar lebih aktif bertanya dan menunjukkan keterampilannya.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan tertib dan diharapkan membawa nilai tanggung jawab dalam keseharian.",
    arah: "Kemauan menerima arahan dan terus belajar merupakan modal penting untuk menjadi tenaga terampil.",
  },
  {
    nama: "Nur Adara Disti Mayla",
    relasi: "Kami melihat Adara mampu membangun kerja sama dan kekompakan melalui kegiatan olahraga. Kami berharap ia terus menjaga kebiasaan saling menyemangati dan menghargai usaha teman.",
    sikap: "Keikutsertaan Adara dalam perlombaan menunjukkan keberanian dan kesiapan menghadapi situasi kompetitif. Kami berharap ia semakin disiplin, tangguh, dan mampu menerima hasil dengan sikap dewasa.",
    partisipasi: "Kami sangat mengapresiasi keterlibatan Adara dalam lomba badminton. Kesediaannya membawa nama kelas merupakan kontribusi nyata yang patut dihargai.",
    ibadah: "Adara dapat mengikuti kegiatan keagamaan dengan baik dan tertib. Kami berharap kebiasaan tersebut semakin memperkuat kejujuran, sportivitas, dan sikap menghargai sesama.",
    arah: "Keberanian, disiplin, dan kemampuan bekerja dalam tim merupakan bekal penting untuk masa depan. Kami berharap Adara terus mengembangkannya dalam kegiatan olahraga maupun pembelajaran.",
    momen: "Adara bersedia menjadi salah satu perwakilan kelas dalam lomba badminton. Kami bangga terhadap keberaniannya mencoba dan memberikan kemampuan terbaik bagi kelas.",
  },
  {
    nama: "Radit Nur Wahid",
    relasi: "Kami melihat Radit mampu berinteraksi dengan teman dan dapat memperluas hubungan yang positif.",
    sikap: "Kami berharap ia semakin disiplin, percaya diri, dan bertanggung jawab.",
    partisipasi: "Radit perlu memperoleh lebih banyak kesempatan mengambil inisiatif dalam teori maupun praktik.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga sikap santun.",
    arah: "Inisiatif dan disiplin akan membantu Radit berkembang menjadi pribadi yang siap menghadapi dunia kerja.",
  },
  {
    nama: "Raditya Pratama",
    relasi: "Kami melihat Raditya dapat membangun kebersamaan dan belajar bekerja dengan berbagai karakter teman.",
    sikap: "Ia memiliki kemampuan yang perlu diperkuat melalui konsistensi dan keberanian mencoba.",
    partisipasi: "Kami berharap Raditya semakin aktif dalam diskusi dan kegiatan praktik.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan tertib dan diharapkan menjaga kejujuran.",
    arah: "Pengalaman praktik dan keberanian menyelesaikan masalah akan menjadi bekal penting dalam bidang otomotif.",
  },
  {
    nama: "Rafli",
    relasi: "Kami melihat Rafli mampu menjadi bagian dari pertemanan kelas dan dapat terus mengembangkan keterbukaan.",
    sikap: "Kami berharap ia semakin mandiri dan tidak mudah berhenti ketika mengalami kesulitan.",
    partisipasi: "Rafli perlu didorong untuk lebih berani bertanya, mencoba, dan mengambil tanggung jawab.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga kepedulian kepada orang lain.",
    arah: "Ketangguhan menghadapi kesulitan akan membantu Rafli berkembang dalam pendidikan maupun pekerjaan.",
  },
  {
    nama: "Repan Ardiansah",
    relasi: "Kami melihat Repan mampu bekerja sama dan berbagi tanggung jawab dalam kegiatan bersama. Kami berharap ia terus belajar menyatukan gagasan, mendengarkan rekannya, dan menjaga komunikasi yang baik.",
    sikap: "Kesediaan Repan mengikuti perlombaan menunjukkan keberanian menghadapi pengalaman baru. Kami mengapresiasi kemauannya mencoba dan berharap ia semakin teliti, bertanggung jawab, serta tidak mudah menyerah.",
    partisipasi: "Kami sangat mengapresiasi Repan yang bersedia mewakili kelas dalam lomba memasak. Kontribusinya menunjukkan keberanian mengambil peran dan kemauan belajar melalui pengalaman nyata.",
    ibadah: "Repan dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kesabaran, kerja sama, kebersihan, dan tanggung jawab terus diterapkan dalam kesehariannya.",
    arah: "Kemampuan bekerja sama dan menyelesaikan tugas praktis akan sangat berguna dalam dunia kerja. Kami berharap Repan terus melatih ketelitian, komunikasi, dan tanggung jawab terhadap hasil pekerjaannya.",
    momen: "Repan bekerja bersama Muhammad Fhajri dalam lomba memasak dan membawa nama kelas X TKRO 1. Kami bangga atas persiapan, keberanian, dan kerja sama yang mereka tunjukkan.",
  },
  {
    nama: "Rizki Alfiansyah",
    relasi: "Kami melihat Rizki mampu bekerja bersama teman dalam kegiatan yang membutuhkan pengetahuan maupun keberanian berbicara. Kami berharap ia terus menjaga komunikasi yang terbuka dan menghargai pendapat orang lain.",
    sikap: "Rizki menunjukkan keberanian yang menonjol karena bersedia terlibat dalam dua perlombaan. Kami mengapresiasi kesiapan tersebut dan berharap ia terus belajar menjaga ketenangan, kerendahan hati, dan kesungguhan mempersiapkan diri.",
    partisipasi: "Kami sangat mengapresiasi keterlibatan Rizki dalam Lomba Cabe atau cerdas cermat serta Lomba Ngotot atau debat. Kesediaannya mengambil dua peran menunjukkan semangat berkontribusi yang kuat bagi kelas.",
    ibadah: "Rizki dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap keberaniannya menyampaikan pendapat selalu disertai kesantunan, kejujuran, dan penghormatan kepada lawan bicara.",
    arah: "Kemampuan berpikir cepat dan berbicara merupakan bekal besar bagi masa depan. Jika terus disertai kebiasaan membaca, mendengarkan, dan menghargai orang lain, kemampuan Rizki akan menjadi kekuatan yang sangat bermanfaat.",
    momen: "Bulan ini Rizki berani mewakili kelas dalam dua kegiatan, yaitu cerdas cermat dan debat. Kami bangga terhadap semangat, keberanian, dan kesediaannya menggunakan kemampuan berpikir untuk membawa nama kelas.",
  },
  {
    nama: "Rizky Aditia Saputra",
    relasi: "Kami melihat Rizky Aditia dapat berinteraksi dan bekerja sama dengan teman.",
    sikap: "Ia memiliki potensi untuk tumbuh melalui disiplin dan kesungguhan.",
    partisipasi: "Kami ingin mendorongnya agar lebih aktif menunjukkan pemikiran dan keterampilan.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga sikap saling menghargai.",
    arah: "Kesungguhan belajar akan membantu Rizky membangun keterampilan yang dapat diandalkan.",
  },
  {
    nama: "Rizky Ramadhan",
    relasi: "Kami melihat Rizky Ramadhan mampu menjadi bagian dari kebersamaan kelas dan dapat memperluas komunikasi.",
    sikap: "Kami berharap ia semakin bertanggung jawab dan percaya terhadap kemampuan dirinya.",
    partisipasi: "Rizky perlu memperoleh ruang untuk lebih aktif bertanya serta mengambil inisiatif.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan tertib serta diharapkan menjaga kesantunan.",
    arah: "Kepercayaan diri yang disertai tanggung jawab akan membuka lebih banyak kesempatan bagi masa depannya.",
  },
  {
    nama: "Wardan Setiawan",
    relasi: "Kami melihat Wardan dapat membangun hubungan yang baik dan memiliki kesempatan menjadi teman yang dapat dipercaya.",
    sikap: "Kami berharap ia terus mengembangkan kedisiplinan, kemandirian, dan ketekunan.",
    partisipasi: "Wardan dapat semakin berkembang dengan lebih aktif mencoba dan menyampaikan gagasan.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan baik serta diharapkan menjaga nilai kejujuran dan kepedulian.",
    arah: "Ketekunan dan sikap dapat dipercaya merupakan bekal penting untuk membangun karier yang baik.",
  },
  {
    nama: "Yuanita Nurul Fitriani",
    relasi: "Kami melihat Yuanita mampu membangun hubungan yang baik dan dapat terus memperluas kerja sama.",
    sikap: "Ia memiliki potensi yang dapat tumbuh melalui rasa percaya diri dan konsistensi.",
    partisipasi: "Kami berharap Yuanita semakin berani menyampaikan pendapat serta menunjukkan keterampilannya.",
    ibadah: "Ia mengikuti kegiatan keagamaan dengan tertib dan diharapkan menerapkan sikap santun serta peduli.",
    arah: "Keberanian menunjukkan kemampuan akan membantu Yuanita mengenali potensi dan menentukan tujuan masa depannya.",
  },
];

async function pastikanElemen(kode: string, label: string, deskripsi: string, dibuatOleh: string) {
  const [ada] = await db.select({ id: elemenKustom.id }).from(elemenKustom).where(eq(elemenKustom.kode, kode)).limit(1);
  if (!ada) await db.insert(elemenKustom).values({ kode, label, deskripsi, dibuatOleh, aktif: true });
}

async function main() {
  if (data.length !== 33 || new Set(data.map((e) => e.nama)).size !== 33) throw new Error("Data seed harus berisi 33 siswa unik.");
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
  await pastikanElemen(ARAH, "Arah Perkembangan & Masa Depan", "Motivasi untuk menghubungkan kebiasaan hari ini dengan potensi dan masa depan siswa.", penulisId);

  const daftar = await db.select({ id: siswa.id, nama: siswa.nama }).from(siswa).where(and(eq(siswa.kelasId, targetKelas.id), eq(siswa.aktif, true)));
  const byNama = new Map(daftar.map((s) => [s.nama.toLocaleLowerCase("id-ID"), s]));
  let ditambahkan = 0, diperbarui = 0;
  const finalDilindungi: string[] = [], tidakDitemukan: string[] = [];
  for (const entri of data) {
    const target = byNama.get(entri.nama.toLocaleLowerCase("id-ID"));
    if (!target) { tidakDitemukan.push(entri.nama); continue; }
    const [existing] = await db.select({ id: raporJiwa.id, status: raporJiwa.status }).from(raporJiwa).where(and(eq(raporJiwa.siswaId, target.id), eq(raporJiwa.bulan, BULAN), eq(raporJiwa.tahun, TAHUN))).limit(1);
    if (existing?.status === "final") { finalDilindungi.push(entri.nama); continue; }
    const itemValues = (id: string) => [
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
        db.insert(raporJiwaItem).values(itemValues(existing.id)),
      ]);
      diperbarui++;
    } else {
      const [rapor] = await db.insert(raporJiwa).values({ siswaId: target.id, bulan: BULAN, tahun: TAHUN, momenSpesifik: entri.momen ?? "", status: "draft", ditulisOleh: penulisId }).returning({ id: raporJiwa.id });
      try { await db.insert(raporJiwaItem).values(itemValues(rapor.id)); ditambahkan++; }
      catch (error) { await db.delete(raporJiwa).where(eq(raporJiwa.id, rapor.id)); throw error; }
    }
  }
  const [hasil] = await db.select({ jumlah: sql<number>`count(*)::int` }).from(raporJiwa).innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId)).where(and(eq(siswa.kelasId, targetKelas.id), eq(raporJiwa.bulan, BULAN), eq(raporJiwa.tahun, TAHUN)));
  console.log(JSON.stringify({ kelas: targetKelas.nama, tahunAjaran: aktif.nama, periode: `${BULAN}/${TAHUN}`, ditambahkan, diperbarui, finalDilindungi, tidakDitemukan, totalEntriPeriodeDiServer: hasil?.jumlah ?? 0 }, null, 2));
}

main().catch((error) => { console.error(error); process.exit(1); });
