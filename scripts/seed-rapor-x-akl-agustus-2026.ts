/** Seed Rapor Jiwa X AKL, Agustus 2026 — teks disetujui guru. */
import { config } from "dotenv";
import { and, eq, ilike, sql } from "drizzle-orm";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

import { db } from "../lib/db";
import {
  elemenKustom,
  kelas,
  raporJiwa,
  raporJiwaItem,
  siswa,
  tahunAjaran,
  users,
} from "../lib/db/schema";

const BULAN = 8;
const TAHUN = 2026;
const NAMA_KELAS = "X AKL";
const IBADAH = "k_kesadaran_beribadah_dan_bermuamalah";
const DIKECUALIKAN = new Set(["Aulia Indriana", "Ahmad Dzaky Putra"]);

type Item = { elemen: "relasi_sosial" | "sikap_karakter" | "partisipasi" | typeof IBADAH; teks: string };
type Entri = { nama: string; momen?: string; items: Item[] };

const data: Entri[] = [
  {
    nama: "Bayu Saputra",
    momen: "Kami bangga Bayu bersedia berpartisipasi dalam lomba badminton. Keberaniannya hadir, mencoba, dan membawa nama kelas merupakan pencapaian yang patut diapresiasi.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Bayu mampu membangun kebersamaan melalui kegiatan bersama teman-temannya. Keterlibatannya dalam olahraga dapat menjadi ruang yang baik untuk belajar bekerja sama, saling menyemangati, dan menghargai kemampuan setiap anggota." },
      { elemen: "sikap_karakter", teks: "Bayu menunjukkan keberanian menghadapi tantangan melalui keikutsertaannya dalam perlombaan. Kami berharap ia terus mengembangkan disiplin, ketekunan, dan kemampuan mengendalikan diri, terutama ketika keadaan tidak berjalan sesuai harapan." },
      { elemen: "partisipasi", teks: "Kami mengapresiasi keterlibatan Bayu dalam lomba badminton. Kesediaannya menjadi perwakilan kelas merupakan bentuk kontribusi yang berarti. Kami berharap semangat tersebut terus dibawa ke dalam pembelajaran dan kegiatan kelas sehari-hari." },
      { elemen: IBADAH, teks: "Kami melihat Bayu mengikuti kegiatan keagamaan dengan baik. Kami berharap kesadaran tersebut semakin tercermin melalui sikap bertanggung jawab, saling membantu, dan tetap menghargai orang lain dalam situasi apa pun." },
    ],
  },
  {
    nama: "Cinta Silviya Ramadhani",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Cinta mampu menjadi bagian dari lingkungan pertemanan kelas. Kami berharap ia semakin terbuka mengenal teman-teman yang berbeda, berani memulai komunikasi, serta membangun hubungan yang saling menghargai." },
      { elemen: "sikap_karakter", teks: "Cinta memiliki potensi yang dapat terus berkembang melalui kebiasaan yang konsisten dan rasa percaya terhadap kemampuan dirinya. Kami berharap ia tidak mudah merasa ragu ketika menghadapi hal baru dan bersedia belajar dari setiap pengalaman." },
      { elemen: "partisipasi", teks: "Kami melihat Cinta mengikuti kegiatan kelas dengan cukup baik. Kami ingin memberinya lebih banyak ruang untuk bertanya, menyampaikan pendapat, dan mengambil peran sehingga kemampuan yang dimilikinya dapat semakin terlihat." },
      { elemen: IBADAH, teks: "Cinta dapat mengikuti kegiatan keagamaan dengan tenang dan tertib. Kami berharap kebiasaan baik ini terus tumbuh dan terlihat melalui kepedulian, kesantunan, serta kemauan membantu orang lain." },
    ],
  },
  {
    nama: "Husna Amelianur",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Husna memiliki dasar yang baik untuk membangun hubungan yang hangat bersama teman-temannya. Kami berharap ia semakin berani membuka komunikasi, mendengarkan orang lain, dan menjadi teman yang dapat memberikan rasa nyaman." },
      { elemen: "sikap_karakter", teks: "Husna memiliki kemampuan yang dapat berkembang ketika ia percaya pada proses dan kemampuan dirinya. Kami berharap ia semakin mandiri, tidak mudah menyerah, serta berani meminta bantuan ketika menghadapi kesulitan." },
      { elemen: "partisipasi", teks: "Kami melihat Husna mengikuti kegiatan kelas dengan baik. Kami berharap ia lebih berani menunjukkan pemikirannya, mengambil kesempatan untuk mencoba, dan tidak merasa takut apabila jawabannya belum sempurna." },
      { elemen: IBADAH, teks: "Husna dapat mengikuti kegiatan keagamaan dengan baik dan tertib. Kami berharap nilai kebaikan tersebut semakin terlihat melalui kesabaran, kepedulian, dan cara berkomunikasi yang santun." },
    ],
  },
  {
    nama: "Kiki",
    momen: "Kiki bersedia mengambil bagian dalam lomba badminton sebagai perwakilan kelas. Kami mengapresiasi keberaniannya untuk mencoba dan menjadi bagian dari perjuangan bersama teman-temannya.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Kiki dapat membangun kebersamaan dan bekerja sama dengan teman melalui kegiatan olahraga. Kami berharap ia terus menjaga kekompakan, saling menyemangati, dan mampu menghargai usaha setiap anggota." },
      { elemen: "sikap_karakter", teks: "Keberanian Kiki mengikuti perlombaan merupakan langkah positif yang kami apresiasi. Kami berharap pengalaman ini semakin menumbuhkan disiplin, ketangguhan, dan kesiapan menerima hasil dengan sikap yang dewasa." },
      { elemen: "partisipasi", teks: "Kami sangat mengapresiasi keterlibatan Kiki dalam lomba badminton. Kesediaannya menjadi bagian dari perwakilan kelas menunjukkan bahwa ia mau mengambil peran. Kami berharap keberanian tersebut terus berkembang dalam kegiatan belajar." },
      { elemen: IBADAH, teks: "Kami melihat Kiki mengikuti kegiatan keagamaan dengan cukup baik. Kami berharap kebiasaan ini terus dijaga dan diwujudkan melalui sportivitas, kejujuran, dan sikap menghargai sesama." },
    ],
  },
  {
    nama: "Maymunah Siti Hawa",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Maymunah mampu berinteraksi dengan baik dalam lingkungan kelas. Kami berharap ia semakin terbuka bekerja sama dengan teman-teman yang berbeda dan berani membangun pertemanan yang lebih luas." },
      { elemen: "sikap_karakter", teks: "Maymunah memiliki potensi yang dapat berkembang melalui ketekunan dan keyakinan terhadap kemampuan dirinya. Kami berharap ia terus belajar menyelesaikan tanggung jawab dengan mandiri dan tidak mudah mundur ketika menghadapi kesulitan." },
      { elemen: "partisipasi", teks: "Kami melihat Maymunah mengikuti kegiatan kelas dengan cukup baik. Kami berharap ia semakin berani bertanya, menyampaikan pendapat, dan mengambil peran dalam kegiatan kelompok agar potensinya lebih terlihat." },
      { elemen: IBADAH, teks: "Maymunah mengikuti kegiatan keagamaan dengan tenang dan tertib. Kami berharap kebiasaan ini terus dipertahankan serta tercermin melalui kesabaran, sikap saling menghargai, dan kepedulian kepada sesama." },
    ],
  },
  {
    nama: "Mellisya Putri",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Mellisya mampu menjadi bagian dari lingkungan pertemanan kelas. Kami berharap ia semakin terbuka membangun komunikasi yang positif dan tidak ragu memberi maupun menerima dukungan dari teman." },
      { elemen: "sikap_karakter", teks: "Mellisya memiliki kesempatan besar untuk menumbuhkan rasa percaya diri melalui keberanian mencoba. Kami berharap ia mampu menerima masukan sebagai bagian dari proses berkembang, bukan sebagai sesuatu yang membuatnya ragu." },
      { elemen: "partisipasi", teks: "Kami ingin mendorong Mellisya agar lebih aktif dalam diskusi dan kegiatan kelompok. Pendapatnya memiliki nilai, dan kami berharap ia semakin berani membagikannya tanpa merasa takut melakukan kesalahan." },
      { elemen: IBADAH, teks: "Kami melihat Mellisya mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kebaikan tersebut semakin terlihat melalui sikap ramah, jujur, dan menghargai orang lain." },
    ],
  },
  {
    nama: "Nabila Octaviana",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Nabila mampu berinteraksi dengan baik dan memiliki potensi menjadi teman yang mendukung orang di sekitarnya. Kami berharap ia terus membangun komunikasi yang terbuka serta memperluas kerja sama dengan teman-teman lainnya." },
      { elemen: "sikap_karakter", teks: "Nabila memiliki kemampuan yang dapat berkembang melalui konsistensi dan tanggung jawab. Kami berharap ia semakin teratur menyelesaikan kewajiban serta berani memperbaiki hal-hal yang masih perlu ditingkatkan." },
      { elemen: "partisipasi", teks: "Kami melihat Nabila memiliki gagasan dan kemampuan yang dapat memberi warna dalam kegiatan kelas. Kami berharap ia lebih berani menyampaikan pendapat dan mengambil inisiatif dalam pekerjaan kelompok." },
      { elemen: IBADAH, teks: "Nabila mengikuti kegiatan keagamaan dengan tertib. Kami berharap kebiasaan tersebut semakin tumbuh menjadi kesadaran pribadi dan tercermin melalui perilaku baik dalam keseharian." },
    ],
  },
  {
    nama: "Nacita Sintia Bela",
    momen: "Nacita bersedia mewakili kelas dalam Lomba Cabe bersama rekannya. Kami bangga atas keberaniannya mengambil peran dan menyelesaikan pengalaman perlombaan sebagai bagian dari proses belajar.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Nacita mampu bekerja sama dan berbagi tanggung jawab dengan teman dalam kegiatan yang membawa nama kelas. Kami berharap kemampuan ini terus berkembang melalui komunikasi yang terbuka dan sikap saling menghargai." },
      { elemen: "sikap_karakter", teks: "Keberanian Nacita mengikuti perlombaan menunjukkan bahwa ia bersedia menghadapi pengalaman baru. Kami mengapresiasi kemauannya mencoba dan berharap ia terus mengembangkan ketelitian, tanggung jawab, dan kesiapan belajar dari proses." },
      { elemen: "partisipasi", teks: "Kami sangat mengapresiasi keterlibatan Nacita dalam Lomba Cabe. Kesediaannya mewakili kelas merupakan kontribusi yang berarti. Kami berharap pengalaman ini mendorongnya semakin aktif dalam kegiatan kelas maupun sekolah." },
      { elemen: IBADAH, teks: "Kami melihat Nacita mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kebersamaan dan kepedulian terus hadir dalam cara ia bekerja sama dan memperlakukan orang lain." },
    ],
  },
  {
    nama: "Najiah",
    momen: "Kami bangga Najiah bersedia menjadi salah satu perwakilan kelas dalam lomba badminton. Keberaniannya untuk tampil dan mencoba layak mendapatkan apresiasi.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Najiah mampu membangun kekompakan dan saling mendukung melalui kegiatan olahraga. Kami berharap ia terus menjaga komunikasi yang positif dan mampu menjadi teman yang memberi semangat." },
      { elemen: "sikap_karakter", teks: "Keikutsertaan Najiah dalam perlombaan menunjukkan keberanian untuk mencoba. Kami berharap pengalaman ini membantunya semakin disiplin, tangguh, dan mampu menerima kemenangan maupun kekalahan dengan lapang." },
      { elemen: "partisipasi", teks: "Kami mengapresiasi keterlibatan Najiah dalam lomba badminton. Kesediaannya tampil merupakan kontribusi yang penting bagi kelas. Kami berharap keberanian ini semakin terlihat dalam pembelajaran." },
      { elemen: IBADAH, teks: "Najiah mengikuti kegiatan keagamaan dengan baik dan tertib. Kami berharap kebiasaan tersebut terus tumbuh bersama sikap sportif, jujur, dan menghargai sesama." },
    ],
  },
  {
    nama: "Nor Latipah",
    momen: "Nor Latipah menunjukkan keberanian dengan mengikuti lomba badminton sebagai perwakilan kelas. Kami mengapresiasi usaha dan kesediaannya memberikan kemampuan terbaik.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Nor Latipah mampu bekerja sama dan menjaga kekompakan bersama teman. Kami berharap ia terus belajar membangun komunikasi yang terbuka dan saling menguatkan." },
      { elemen: "sikap_karakter", teks: "Keikutsertaannya dalam perlombaan menunjukkan kemauan keluar dari zona nyaman. Kami mengapresiasi keberanian tersebut dan berharap ia semakin percaya diri menghadapi tantangan baru." },
      { elemen: "partisipasi", teks: "Kami sangat menghargai keterlibatan Nor Latipah dalam lomba badminton. Kesediaannya membawa nama kelas merupakan kontribusi yang berarti dan menunjukkan kemauan untuk mengambil peran." },
      { elemen: IBADAH, teks: "Kami melihat Nor Latipah mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kesabaran, sportivitas, dan saling menghargai terus hadir dalam kesehariannya." },
    ],
  },
  {
    nama: "Nur Humairah",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Nur Humairah dapat membangun hubungan yang baik dalam lingkungan kelas. Kami berharap ia semakin terbuka mengenal teman yang berbeda dan tidak ragu memulai komunikasi." },
      { elemen: "sikap_karakter", teks: "Nur Humairah memiliki potensi yang dapat berkembang melalui kebiasaan belajar yang teratur. Kami berharap ia semakin percaya diri mengambil keputusan dan bertanggung jawab terhadap pilihannya." },
      { elemen: "partisipasi", teks: "Kami melihat Nur Humairah mengikuti kegiatan kelas dengan cukup baik. Kami ingin mendorongnya agar lebih aktif bertanya dan menyampaikan tanggapan sehingga kemampuannya semakin terlihat." },
      { elemen: IBADAH, teks: "Nur Humairah dapat mengikuti kegiatan keagamaan dengan tenang dan tertib. Kami berharap kebiasaan ini terus memperkuat sikap santun dan kepeduliannya kepada sesama." },
    ],
  },
  {
    nama: "Rani Rachmadina",
    momen: "Rani bekerja bersama Shifa dalam lomba memasak dan ikut membawa nama kelas X AKL. Kami bangga melihat kesediaannya mempersiapkan diri, bekerja sama, dan berani menunjukkan hasil usaha mereka.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Rani mampu bekerja sama dan berbagi tanggung jawab bersama teman. Keterlibatannya dalam perlombaan menjadi kesempatan baik untuk belajar berkomunikasi dan menyatukan gagasan." },
      { elemen: "sikap_karakter", teks: "Rani menunjukkan keberanian mencoba pengalaman baru melalui lomba memasak. Kami mengapresiasi kesiapan dan usahanya serta berharap ia terus mengembangkan ketelitian, kreativitas, dan tanggung jawab." },
      { elemen: "partisipasi", teks: "Kami sangat mengapresiasi Rani yang bersedia mewakili kelas dalam lomba memasak. Keikutsertaannya merupakan kontribusi nyata yang patut dibanggakan, terlepas dari hasil akhir perlombaan." },
      { elemen: IBADAH, teks: "Kami melihat Rani mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kesabaran, kerja sama, dan saling membantu terus diterapkan dalam kegiatan sehari-hari." },
    ],
  },
  {
    nama: "Riayana",
    momen: "Kami bangga Riayana bersedia mengikuti lomba badminton dan membawa nama kelas. Keberanian untuk berpartisipasi merupakan pengalaman penting yang patut dihargai.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Riayana mampu bekerja sama dan membangun kekompakan dalam kegiatan olahraga. Kami berharap ia terus menjaga kebiasaan menyemangati dan menghargai usaha teman." },
      { elemen: "sikap_karakter", teks: "Riayana menunjukkan keberanian menghadapi situasi kompetitif melalui keikutsertaannya dalam perlombaan. Kami berharap ia semakin mampu menjaga ketenangan, disiplin, dan ketekunan." },
      { elemen: "partisipasi", teks: "Kami mengapresiasi keterlibatan Riayana dalam lomba badminton. Kesediaannya mengambil tanggung jawab sebagai perwakilan kelas menunjukkan semangat berkontribusi yang baik." },
      { elemen: IBADAH, teks: "Riayana mengikuti kegiatan keagamaan dengan tertib. Kami berharap kebiasaan ini semakin memperkuat sikap jujur, sportif, dan menghargai orang lain." },
    ],
  },
  {
    nama: "Rihhadatul Aisya",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Rihhadatul mampu membangun komunikasi dalam lingkungan kelas. Kami berharap ia semakin terbuka memahami sudut pandang teman dan berani menyampaikan perasaannya dengan baik." },
      { elemen: "sikap_karakter", teks: "Rihhadatul memiliki kemampuan yang dapat berkembang melalui konsistensi dan rasa percaya diri. Kami berharap ia tidak ragu menunjukkan potensi serta mampu menerima masukan sebagai bagian dari proses belajar." },
      { elemen: "partisipasi", teks: "Kami ingin memberi Rihhadatul lebih banyak ruang untuk bertanya, berpendapat, dan mengambil peran baru. Kami percaya keterlibatan yang dilakukan secara bertahap akan membantu kemampuannya semakin terlihat." },
      { elemen: IBADAH, teks: "Rihhadatul mengikuti kegiatan keagamaan dengan baik. Kami berharap kebiasaan tersebut terus mendukung perkembangan sikap santun, peduli, dan bertanggung jawab." },
    ],
  },
  {
    nama: "Riski Amelia",
    momen: "Riski bersedia mengikuti Lomba Cabe bersama Nacita dan membawa nama kelas X AKL. Kami bangga atas keberaniannya mencoba dan memberikan kontribusi dalam kegiatan sekolah.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Riski mampu bekerja sama dan berbagi peran dalam kegiatan bersama teman. Kami berharap ia terus mengembangkan komunikasi yang terbuka serta mampu menghargai proses dan usaha orang lain." },
      { elemen: "sikap_karakter", teks: "Keberanian Riski mengikuti perlombaan menunjukkan kemauan menghadapi pengalaman baru. Kami mengapresiasi usahanya dan berharap ia semakin percaya diri, teliti, dan bertanggung jawab." },
      { elemen: "partisipasi", teks: "Kami sangat mengapresiasi keterlibatan Riski dalam Lomba Cabe. Kesediaannya menjadi perwakilan kelas adalah kontribusi yang berarti. Kami berharap pengalaman tersebut memperkuat keberaniannya mengikuti kegiatan lain." },
      { elemen: IBADAH, teks: "Kami melihat Riski mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kepedulian dan saling membantu semakin terlihat melalui hubungan yang dibangunnya dengan teman." },
    ],
  },
  {
    nama: "Selvira",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Selvira mampu menjadi bagian dari lingkungan pertemanan kelas. Kami berharap ia semakin terbuka membangun relasi dengan lebih banyak teman dan berani menyampaikan apa yang dipikirkannya." },
      { elemen: "sikap_karakter", teks: "Selvira memiliki kesempatan untuk mengembangkan kemandirian, disiplin, dan keyakinan terhadap kemampuan dirinya. Kami berharap ia terus belajar bertanggung jawab tanpa takut meminta bantuan ketika membutuhkan." },
      { elemen: "partisipasi", teks: "Kami ingin mendorong Selvira agar lebih aktif dalam diskusi dan kegiatan kelompok. Keterlibatan kecil yang dilakukan secara konsisten akan membantu potensinya semakin terlihat." },
      { elemen: IBADAH, teks: "Selvira mengikuti kegiatan keagamaan dengan tenang dan baik. Kami berharap nilai kebaikan tersebut terus tercermin melalui sikap ramah, jujur, dan saling menghargai." },
    ],
  },
  {
    nama: "Shifa Adelia Putri",
    momen: "Shifa bekerja bersama Rani dalam lomba memasak dan berani menunjukkan hasil usaha mereka sebagai perwakilan kelas. Kami bangga terhadap kemauan, persiapan, dan kerja sama yang mereka tunjukkan.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Shifa mampu berkomunikasi dan berbagi tanggung jawab dalam kegiatan bersama teman. Kemampuan bekerja sama ini menjadi kekuatan yang dapat terus dikembangkan." },
      { elemen: "sikap_karakter", teks: "Keikutsertaan Shifa dalam lomba memasak menunjukkan kreativitas dan keberanian menghadapi tantangan. Kami mengapresiasi usaha serta kesediaannya belajar melalui proses persiapan dan perlombaan." },
      { elemen: "partisipasi", teks: "Kami sangat mengapresiasi Shifa yang bersedia mewakili kelas dalam lomba memasak. Kontribusinya menunjukkan bahwa ia berani mengambil peran dan menggunakan kemampuannya dalam kegiatan sekolah." },
      { elemen: IBADAH, teks: "Kami melihat Shifa mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kesabaran, ketelitian, dan sikap menghargai proses terus hadir dalam kesehariannya." },
    ],
  },
  {
    nama: "Sinta Wati",
    momen: "Sinta berani mengikuti Lomba Ngotot bersama Siti Mei Saroh sebagai perwakilan kelas. Kami bangga melihat keberaniannya tampil, menyampaikan kemampuan, dan menghadapi suasana perlombaan.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Sinta mampu bekerja sama dan membangun komunikasi bersama teman. Kami berharap keberaniannya berbicara terus disertai kemampuan mendengarkan dan menghargai sudut pandang orang lain." },
      { elemen: "sikap_karakter", teks: "Keikutsertaan Sinta dalam perlombaan menunjukkan rasa percaya diri dan kemauan menghadapi tantangan. Kami mengapresiasi keberaniannya dan berharap ia terus belajar menyampaikan pemikiran dengan tenang serta terarah." },
      { elemen: "partisipasi", teks: "Kami sangat mengapresiasi keterlibatan Sinta dalam Lomba Ngotot. Kesediaannya tampil menjadi kontribusi yang berarti bagi kelas. Pengalaman tersebut dapat memperkuat kemampuan berpikir, berbicara, dan merespons dengan baik." },
      { elemen: IBADAH, teks: "Kami melihat Sinta mengikuti kegiatan keagamaan dengan baik. Kami berharap nilai kesantunan dan penghormatan kepada orang lain terus menjadi dasar ketika ia menyampaikan pendapat." },
    ],
  },
  {
    nama: "Siti Mei Saroh",
    momen: "Siti Mei mengikuti Lomba Ngotot bersama Sinta Wati dan berani membawa kemampuan dirinya sebagai perwakilan kelas. Kami bangga terhadap keberanian dan usahanya selama kegiatan tersebut.",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Siti Mei mampu bekerja sama dan membangun komunikasi dengan teman. Kami berharap ia terus belajar menyampaikan gagasan sekaligus memberi ruang kepada orang lain untuk berbicara." },
      { elemen: "sikap_karakter", teks: "Siti Mei menunjukkan keberanian menghadapi situasi kompetitif. Kami mengapresiasi kesiapan tersebut dan berharap ia semakin mampu menjaga ketenangan serta merespons perbedaan secara dewasa." },
      { elemen: "partisipasi", teks: "Kami sangat menghargai keterlibatan Siti Mei dalam Lomba Ngotot. Keberaniannya tampil sebagai perwakilan kelas menunjukkan kemauan mengambil peran dan menggunakan kemampuan yang dimilikinya." },
      { elemen: IBADAH, teks: "Kami melihat Siti Mei mengikuti kegiatan keagamaan dengan tertib. Kami berharap nilai saling menghormati, kesabaran, dan kesantunan terus hadir dalam setiap komunikasinya." },
    ],
  },
  {
    nama: "Zaskia Ramadani",
    items: [
      { elemen: "relasi_sosial", teks: "Kami melihat Zaskia mampu membangun hubungan yang baik dalam lingkungan kelas. Kami berharap ia semakin terbuka kepada teman-temannya dan berani memulai komunikasi yang positif." },
      { elemen: "sikap_karakter", teks: "Zaskia memiliki potensi yang dapat berkembang melalui ketekunan dan keberanian mencoba. Kami berharap ia semakin yakin terhadap kemampuan dirinya serta tidak mudah menyerah ketika menghadapi kesulitan." },
      { elemen: "partisipasi", teks: "Kami melihat Zaskia mengikuti kegiatan kelas dengan cukup baik. Kami berharap ia lebih berani mengambil inisiatif, menyampaikan gagasan, dan mencoba peran yang belum pernah dilakukan." },
      { elemen: IBADAH, teks: "Zaskia dapat mengikuti kegiatan keagamaan dengan baik. Kami berharap kebiasaan tersebut terus tumbuh dan tercermin melalui sikap ramah, tertib, jujur, dan bertanggung jawab." },
    ],
  },
];

async function main() {
  if (data.some((e) => DIKECUALIKAN.has(e.nama))) throw new Error("Siswa yang dikecualikan masuk ke data seed.");

  const [tahunAktif] = await db.select({ id: tahunAjaran.id, nama: tahunAjaran.nama }).from(tahunAjaran).where(eq(tahunAjaran.aktif, true)).limit(1);
  if (!tahunAktif) throw new Error("Tidak ada tahun ajaran aktif.");

  const [targetKelas] = await db.select({ id: kelas.id, nama: kelas.nama, waliKelasId: kelas.waliKelasId }).from(kelas).where(and(eq(kelas.tahunAjaranId, tahunAktif.id), ilike(kelas.nama, NAMA_KELAS))).limit(1);
  if (!targetKelas) throw new Error(`Kelas ${NAMA_KELAS} tidak ditemukan.`);

  let penulisId = targetKelas.waliKelasId;
  if (!penulisId) {
    const [admin] = await db.select({ id: users.id }).from(users).where(and(eq(users.role, "admin"), eq(users.aktif, true))).limit(1);
    penulisId = admin?.id ?? null;
  }
  if (!penulisId) throw new Error("Wali kelas atau admin aktif tidak ditemukan.");

  const [elemenAda] = await db.select({ id: elemenKustom.id }).from(elemenKustom).where(eq(elemenKustom.kode, IBADAH)).limit(1);
  if (!elemenAda) {
    await db.insert(elemenKustom).values({
      kode: IBADAH,
      label: "Kesadaran Beribadah dan Bermuamalah",
      deskripsi: "Kesadaran menjalankan ibadah dan menerapkan akhlak baik dalam hubungan dengan sesama.",
      pemanduPositif: "Kebiasaan baik apa yang terlihat dalam ibadah dan interaksinya dengan sesama?",
      pemanduDukungan: "Dukungan apa yang dapat membantu kesadarannya terus bertumbuh?",
      dibuatOleh: penulisId,
      aktif: true,
    });
  }

  const daftar = await db.select({ id: siswa.id, nama: siswa.nama }).from(siswa).where(and(eq(siswa.kelasId, targetKelas.id), eq(siswa.aktif, true)));
  const siswaByNama = new Map(daftar.map((s) => [s.nama.toLocaleLowerCase("id-ID"), s]));
  let ditambahkan = 0;
  let diperbarui = 0;
  const finalDilindungi: string[] = [];
  const tidakDitemukan: string[] = [];

  for (const entri of data) {
    const target = siswaByNama.get(entri.nama.toLocaleLowerCase("id-ID"));
    if (!target) { tidakDitemukan.push(entri.nama); continue; }

    const [existing] = await db.select({ id: raporJiwa.id, status: raporJiwa.status }).from(raporJiwa).where(and(eq(raporJiwa.siswaId, target.id), eq(raporJiwa.bulan, BULAN), eq(raporJiwa.tahun, TAHUN))).limit(1);
    if (existing?.status === "final") { finalDilindungi.push(entri.nama); continue; }

    const itemValues = (raporId: string) => entri.items.map((item, urutan) => ({ raporJiwaId: raporId, elemen: item.elemen, teksPositif: item.teks, teksDukungan: null, urutan }));
    if (existing) {
      await db.batch([
        db.update(raporJiwa).set({ momenSpesifik: entri.momen ?? "", status: "draft", finalizedAt: null, ditulisOleh: penulisId, updatedAt: new Date() }).where(eq(raporJiwa.id, existing.id)),
        db.delete(raporJiwaItem).where(eq(raporJiwaItem.raporJiwaId, existing.id)),
        db.insert(raporJiwaItem).values(itemValues(existing.id)),
      ]);
      diperbarui++;
      continue;
    }

    const [rapor] = await db.insert(raporJiwa).values({ siswaId: target.id, bulan: BULAN, tahun: TAHUN, momenSpesifik: entri.momen ?? "", status: "draft", ditulisOleh: penulisId }).returning({ id: raporJiwa.id });
    try {
      await db.insert(raporJiwaItem).values(itemValues(rapor.id));
      ditambahkan++;
    } catch (error) {
      await db.delete(raporJiwa).where(eq(raporJiwa.id, rapor.id));
      throw error;
    }
  }

  const [hasil] = await db.select({ jumlah: sql<number>`count(*)::int` }).from(raporJiwa).innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId)).where(and(eq(siswa.kelasId, targetKelas.id), eq(raporJiwa.bulan, BULAN), eq(raporJiwa.tahun, TAHUN)));
  console.log(JSON.stringify({ kelas: targetKelas.nama, tahunAjaran: tahunAktif.nama, periode: `${BULAN}/${TAHUN}`, ditambahkan, diperbarui, finalDilindungi, tidakDitemukan, dikecualikan: [...DIKECUALIKAN], totalEntriPeriodeDiServer: hasil?.jumlah ?? 0 }, null, 2));
}

main().catch((error) => { console.error(error); process.exit(1); });
