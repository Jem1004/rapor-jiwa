/**
 * Seed Rapor Jiwa kelas X TKJ untuk Agustus 2026.
 *
 * - Mencocokkan kelas pada tahun ajaran aktif.
 * - Mencocokkan siswa berdasarkan nama persis (case-insensitive).
 * - Memperbarui entri yang masih draft agar sesuai isi seed.
 * - Tidak menimpa entri yang sudah final.
 * - Seluruh entri baru disimpan sebagai draft untuk ditinjau guru.
 */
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
const KELAS = "X TKJ";
const KODE_IBADAH = "k_kesadaran_beribadah_dan_bermuamalah";

type Item = {
  elemen: "relasi_sosial" | "sikap_karakter" | "partisipasi" | typeof KODE_IBADAH;
  positif: string;
  dukungan?: string;
};

type Entri = {
  nama: string;
  momen?: string;
  items: Item[];
};

const data: Entri[] = [
  {
    nama: "Ahmad Dzikriy Panggabean",
    momen: "Bulan ini, Ahmad mulai menunjukkan keberanian untuk mencoba terlibat dalam pembelajaran meskipun masih terlihat malu.",
    items: [
      { elemen: "relasi_sosial", positif: "Ahmad dapat bergaul dengan baik dan menunjukkan sikap yang hangat kepada teman-temannya.", dukungan: "Semoga ia terus menjaga keterbukaan dan hubungan baik tersebut." },
      { elemen: "partisipasi", positif: "Ahmad telah menunjukkan inisiatif untuk mencoba meskipun masih terlihat malu dalam pembelajaran.", dukungan: "Ia perlu terus diberi ruang yang aman agar semakin berani bertanya dan menyampaikan pendapat." },
      { elemen: "sikap_karakter", positif: "Ahmad menunjukkan kemauan belajar dan tidak menutup diri terhadap pengalaman baru.", dukungan: "Semoga ia semakin percaya pada kemampuan dirinya." },
    ],
  },
  {
    nama: "Anas Nur Ihsan",
    momen: "Perhatian Anas kepada teman-temannya terlihat melalui komunikasi yang ia bangun, termasuk ketika berinteraksi melalui media sosial.",
    items: [
      { elemen: "relasi_sosial", positif: "Anas berkomunikasi dengan baik dan menunjukkan perhatian kepada teman-temannya.", dukungan: "Ia masih perlu didorong untuk membangun relasi secara langsung dengan lebih banyak teman sekelas." },
      { elemen: "partisipasi", positif: "Anas cukup aktif berkomunikasi dan memberi perhatian kepada teman melalui media sosial.", dukungan: "Semoga rasa percaya diri tersebut perlahan hadir juga dalam interaksi dan kegiatan di kelas." },
      { elemen: "sikap_karakter", positif: "Anas memiliki sikap yang tenang dan perhatian kepada orang di sekitarnya.", dukungan: "Ia perlu terus memperoleh ruang yang aman untuk menunjukkan kemampuan tanpa takut keliru." },
    ],
  },
  {
    nama: "Andika Putra Pratama",
    momen: "Bulan ini, Andika terlihat memiliki hubungan yang hangat dan perhatian kepada teman-temannya, baik di kelas sendiri maupun di lingkungan kelas lainnya.",
    items: [
      { elemen: "relasi_sosial", positif: "Andika dapat bergaul dengan baik dan dikenal sebagai pribadi yang pendiam tetapi hangat serta perhatian kepada teman.", dukungan: "Semoga hubungan baik ini tetap disertai kesadaran terhadap waktu dan tanggung jawab di kelas sendiri." },
      { elemen: "sikap_karakter", positif: "Andika mampu membangun relasi dengan teman dari lingkungan yang berbeda.", dukungan: "Ia perlu semakin terampil menyeimbangkan waktu bergaul dan tanggung jawab belajar." },
      { elemen: "partisipasi", positif: "Andika memiliki potensi untuk terlibat lebih baik ketika perhatiannya tertuju pada pembelajaran.", dukungan: "Semoga ia semakin konsisten menjaga fokus selama kegiatan belajar berlangsung." },
    ],
  },
  {
    nama: "Asyifah Nur Wahyuni",
    momen: "Pada lomba debat, Asyifah tampil percaya diri dan mampu menyampaikan argumen serta sanggahan dengan baik.",
    items: [
      { elemen: "relasi_sosial", positif: "Asyifah menunjukkan perhatian kepada teman dan mampu berinteraksi dengan percaya diri.", dukungan: "Semoga ia terus menjaga keterbukaan terhadap pandangan orang lain." },
      { elemen: "partisipasi", positif: "Asyifah sangat positif dan produktif; dalam lomba debat ia mampu menyusun argumen, menyampaikan sanggahan, dan mengutarakan pendapat dengan jelas." },
      { elemen: "sikap_karakter", positif: "Keberanian, kesiapan belajar, dan kepercayaan diri Asyifah menjadi kekuatan yang menonjol bulan ini.", dukungan: "Kemampuan tersebut dapat terus dikembangkan dengan tetap rendah hati dan menghargai lawan bicara." },
    ],
  },
  {
    nama: "Aulia Sulistiana",
    momen: "Pada kegiatan Penerimaan Tamu Ambalan, Aulia berani menampilkan diri dan memberikan penampilan yang baik serta memukau.",
    items: [
      { elemen: "relasi_sosial", positif: "Aulia dapat bergaul dengan baik bersama teman-teman yang sudah dekat dengannya.", dukungan: "Semoga ia semakin terbuka mengenal lebih banyak teman agar relasi dan pengalamannya semakin luas." },
      { elemen: "partisipasi", positif: "Aulia menunjukkan keberanian tampil dengan baik dan memukau dalam kegiatan Penerimaan Tamu Ambalan." },
      { elemen: "sikap_karakter", positif: "Keberanian Aulia dalam kegiatan sekolah menunjukkan potensi besar untuk berkembang.", dukungan: "Dalam berinteraksi dengan guru ia masih perlu didorong agar semakin percaya diri dan terbuka." },
    ],
  },
  {
    nama: "Azzahra",
    momen: "Bulan ini, Azzahra konsisten membawa suasana yang hidup dan menyenangkan dalam keseharian kelas.",
    items: [
      { elemen: "relasi_sosial", positif: "Azzahra merupakan pribadi yang ceria, menyenangkan, dan mudah bergaul sehingga suasana kelas terasa lebih hidup." },
      { elemen: "sikap_karakter", positif: "Azzahra memiliki energi besar dan mampu mengekspresikan dirinya dengan terbuka.", dukungan: "Semoga ia semakin terbiasa menyampaikan perasaan dengan tenang agar orang di sekitarnya dapat memahami dan mendukungnya." },
      { elemen: "partisipasi", positif: "Azzahra sangat aktif dan membawa semangat dalam berbagai interaksi di kelas.", dukungan: "Energi positif tersebut dapat terus diarahkan untuk membantu kegiatan kelas dan mengajak teman ikut terlibat." },
    ],
  },
  {
    nama: "Bagas Rakhmad Afandi",
    momen: "Rasa penasaran Bagas terlihat dari keaktifannya dalam mengikuti dan membicarakan berbagai pengetahuan selama bulan ini.",
    items: [
      { elemen: "partisipasi", positif: "Bagas terlihat aktif dalam pembelajaran dan menunjukkan rasa penasaran yang tinggi terhadap berbagai ilmu pengetahuan." },
      { elemen: "sikap_karakter", positif: "Bagas mampu berkomunikasi dengan baik dan memiliki kemauan kuat untuk memahami hal-hal baru.", dukungan: "Rasa ingin tahunya perlu terus diarahkan menjadi kebiasaan belajar yang mendalam dan konsisten." },
      { elemen: "relasi_sosial", positif: "Bagas menunjukkan perhatian kepada teman-temannya dan dapat terlibat secara aktif dalam lingkungan kelas.", dukungan: "Semoga ia terus menggunakan pengetahuan dan kemampuannya untuk memberi kontribusi positif." },
    ],
  },
  {
    nama: "Dzaqira Azelia",
    momen: "Dzaqira menunjukkan penampilan yang baik dalam pelaksanaan kegiatan Penerimaan Tamu Ambalan.",
    items: [
      { elemen: "relasi_sosial", positif: "Dzaqira dapat bergaul dengan baik bersama teman-teman yang sudah dikenalnya.", dukungan: "Semoga ia semakin terbuka membangun interaksi dengan seluruh teman sekelas maupun siswa dari kelas lain." },
      { elemen: "partisipasi", positif: "Dzaqira mampu tampil dengan baik dalam kegiatan Penerimaan Tamu Ambalan." },
      { elemen: "sikap_karakter", positif: "Penampilannya dalam kegiatan sekolah menunjukkan bahwa Dzaqira memiliki kemampuan untuk berkembang.", dukungan: "Ia dapat terus didorong untuk lebih berinisiatif dan percaya diri mengambil peran baru." },
    ],
  },
  {
    nama: "Elina Agustin",
    momen: "Bulan ini, Elina menunjukkan kepedulian melalui kebiasaannya berbagi dan membangun percakapan yang akrab bersama teman-temannya.",
    items: [
      { elemen: "relasi_sosial", positif: "Elina merupakan pribadi yang ceria, menyenangkan, mudah diajak berbicara, dan suka berbagi dengan teman-temannya." },
      { elemen: "sikap_karakter", positif: "Elina berani menyampaikan pendapat dan mempertahankan pandangannya.", dukungan: "Semoga keberaniannya semakin dilengkapi kemampuan memilih waktu, nada, dan cara berbicara yang membuat semua pihak tetap dihargai." },
      { elemen: "partisipasi", positif: "Kemampuan berkomunikasi Elina dapat menjadi kontribusi positif dalam diskusi kelas.", dukungan: "Ia dapat menggunakan semangat dan keceriannya untuk membangun percakapan yang sehat." },
    ],
  },
  {
    nama: "Geogerius Ronaldino",
    momen: "Ronald beberapa kali mengambil inisiatif untuk mengingatkan teman-temannya melaksanakan salat dan menjalankan tanggung jawab bersama.",
    items: [
      { elemen: KODE_IBADAH, positif: "Ronald menunjukkan kepedulian yang sangat baik dengan mengingatkan teman-temannya untuk melaksanakan salat dan menjalankan tanggung jawab bersama." },
      { elemen: "relasi_sosial", positif: "Ronald dikenal ramah, sopan, dan perhatian kepada teman-temannya sehingga dapat menjadi pengaruh positif di kelas." },
      { elemen: "sikap_karakter", positif: "Ronald memiliki rasa ingin tahu yang tinggi serta kepedulian terhadap tanggung jawab bersama.", dukungan: "Semoga ia terus menjaga keteladanan ini dengan hangat, rendah hati, dan menghargai keadaan setiap teman." },
      { elemen: "partisipasi", positif: "Ronald menunjukkan inisiatif untuk mengingatkan tanggung jawab bersama dan ikut menjaga suasana kelas tetap positif. Kepedulian tersebut merupakan bentuk kontribusi yang baik bagi teman-temannya." },
    ],
  },
  {
    nama: "Hasrul Aditya",
    momen: "Bulan ini, Hasrul beberapa kali menunjukkan bahwa ia dapat diandalkan dan cepat mengambil peran ketika dibutuhkan.",
    items: [
      { elemen: "relasi_sosial", positif: "Hasrul merupakan siswa yang menyenangkan dan mampu membawa suasana positif ke dalam kelas." },
      { elemen: "partisipasi", positif: "Hasrul aktif, gesit, dan dapat diandalkan ketika kelas memerlukan bantuan." },
      { elemen: "sikap_karakter", positif: "Hasrul memiliki energi besar dan tidak ragu mengambil peran dalam kegiatan bersama.", dukungan: "Semoga ia semakin terampil menahan diri dan menyalurkan semangat melalui komunikasi yang santun serta tepat." },
    ],
  },
  {
    nama: "Jahra Prakasih",
    momen: "Bulan ini, Jahra menunjukkan bahwa kehadirannya dapat menjadi dukungan yang baik bagi teman-temannya.",
    items: [
      { elemen: "relasi_sosial", positif: "Jahra dapat menjadi pendukung yang baik, tidak memilih-milih dalam berteman, serta bersikap ramah dan rendah hati." },
      { elemen: "sikap_karakter", positif: "Jahra menunjukkan tanggung jawab yang baik dalam menjalankan tugas-tugasnya dan dapat dipercaya." },
      { elemen: "partisipasi", positif: "Kepedulian Jahra kepada teman merupakan kontribusi yang berharga bagi kelas.", dukungan: "Semoga ia semakin berani menunjukkan gagasan maupun kemampuan yang dimilikinya." },
    ],
  },
  {
    nama: "Kevin Dwi Novansyah",
    momen: "Bulan ini, Kevin tetap menunjukkan kerajinan dan tanggung jawab dalam menjalankan tugas-tugas pembelajaran.",
    items: [
      { elemen: "relasi_sosial", positif: "Kevin mampu menjadi dirinya sendiri dan memiliki pembawaan menyenangkan yang membuat interaksi bersama teman terasa hidup." },
      { elemen: "sikap_karakter", positif: "Kevin menunjukkan tanggung jawab yang baik dalam menyelesaikan tugas-tugasnya dan memiliki kepercayaan diri yang kuat." },
      { elemen: "partisipasi", positif: "Kevin berani tampil dan mengekspresikan dirinya.", dukungan: "Dalam berbicara, ia perlu terus mempertimbangkan pilihan kata agar semangat bercandanya tetap menyenangkan dan tidak menyinggung orang lain." },
    ],
  },
  {
    nama: "Lailatul Nurfajrah Ramadani",
    momen: "Bulan ini, kemampuan komunikasi Lailatul menjadi salah satu hal positif yang dapat terus dikembangkan dalam pergaulan dan kegiatan kelas.",
    items: [
      { elemen: "relasi_sosial", positif: "Lailatul mampu berkomunikasi dengan baik dan memiliki dasar positif untuk membangun hubungan yang sehat bersama teman-temannya." },
      { elemen: "sikap_karakter", positif: "Lailatul memiliki kesempatan untuk menumbuhkan rasa percaya diri yang berasal dari kemampuan, sikap baik, dan caranya membawa diri.", dukungan: "Semoga ia semakin nyaman menjadi dirinya sendiri dan terus mengembangkan kualitas positif yang dimilikinya." },
      { elemen: KODE_IBADAH, positif: "Lailatul menunjukkan keterbukaan untuk terus bertumbuh dalam kebiasaan baik.", dukungan: "Semoga ia dapat meningkatkan konsistensi beribadah secara bertahap melalui kesadaran pribadi dan kesungguhan." },
      { elemen: "partisipasi", positif: "Kemampuan komunikasi Lailatul menjadi modal yang baik untuk terlibat dalam kegiatan kelas. Semoga ia semakin percaya diri menyampaikan gagasan dan memberi kontribusi positif dalam kegiatan bersama." },
    ],
  },
  {
    nama: "M. Fathir Pratama",
    momen: "Bulan ini terlihat bahwa Fathir dapat berinteraksi dengan hangat dalam lingkungan pertemanan yang membuatnya merasa nyaman.",
    items: [
      { elemen: "relasi_sosial", positif: "Fathir merupakan pribadi yang baik dan terlihat santai serta menyenangkan dalam lingkungan pertemanan yang sudah akrab." },
      { elemen: "sikap_karakter", positif: "Fathir memiliki energi dan rasa ingin tahu yang dapat diarahkan menjadi hal positif.", dukungan: "Ia perlu semakin terampil menyeimbangkan waktu bergaul, ketepatan waktu, dan tanggung jawab belajar." },
      { elemen: "partisipasi", positif: "Fathir dapat berkomunikasi dengan baik ketika berada dalam lingkungan yang membuatnya nyaman.", dukungan: "Dengan kesempatan bertahap, ia diharapkan semakin percaya diri menunjukkan kemampuan di kelas." },
    ],
  },
  {
    nama: "Maulida Nur Asya",
    items: [
      { elemen: "relasi_sosial", positif: "Maulida menunjukkan sikap yang ramah dan mampu menjaga hubungan yang baik dengan teman-temannya.", dukungan: "Semoga ia semakin nyaman mengenal lebih banyak teman di lingkungan kelas." },
      { elemen: "sikap_karakter", positif: "Maulida memperlihatkan sikap yang tenang dan dapat mengikuti kegiatan kelas dengan baik.", dukungan: "Semoga ia semakin yakin terhadap kemampuan dirinya." },
      { elemen: "partisipasi", positif: "Maulida telah mengikuti kegiatan pembelajaran dengan cukup baik.", dukungan: "Ia dapat terus didorong untuk lebih berani bertanya, menyampaikan pendapat, dan mengambil bagian dalam kegiatan bersama." },
    ],
  },
  {
    nama: "Mila Anjani",
    items: [
      { elemen: "relasi_sosial", positif: "Mila mampu membangun komunikasi yang baik dengan teman-teman di sekitarnya.", dukungan: "Keterbukaannya dapat terus dikembangkan agar semakin nyaman bekerja sama dengan berbagai teman." },
      { elemen: "partisipasi", positif: "Mila memiliki kesempatan untuk menunjukkan kemampuan melalui diskusi maupun kegiatan kelas.", dukungan: "Setiap keberanian untuk mencoba akan menjadi langkah penting dalam perkembangannya." },
      { elemen: "sikap_karakter", positif: "Mila menunjukkan kemauan mengikuti proses belajar dan menyesuaikan diri dengan kegiatan kelas.", dukungan: "Semoga ia terus bertumbuh menjadi pribadi yang percaya diri dan bertanggung jawab." },
    ],
  },
  {
    nama: "Muh. Akil Dalvin",
    items: [
      { elemen: "sikap_karakter", positif: "Akil menunjukkan pembawaan yang tenang dan mampu mengikuti berbagai kegiatan kelas.", dukungan: "Potensinya dapat semakin terlihat ketika ia memperoleh kesempatan dan kepercayaan untuk mencoba." },
      { elemen: "relasi_sosial", positif: "Akil dapat membangun hubungan yang baik dengan teman-temannya.", dukungan: "Semoga ia semakin terbuka dalam berkomunikasi dan memberi pengaruh positif." },
      { elemen: "partisipasi", positif: "Akil memiliki kemampuan yang dapat dikembangkan melalui keterlibatan di kelas.", dukungan: "Ia perlu terus didorong untuk menyampaikan gagasan dan mengambil peran dalam kegiatan bersama." },
    ],
  },
  {
    nama: "Muhammad Dafah",
    items: [
      { elemen: "partisipasi", positif: "Dafah memiliki ruang yang luas untuk menunjukkan kemampuan dan rasa ingin tahunya dalam pembelajaran.", dukungan: "Semoga ia semakin berani bertanya, mencoba, dan terlibat ketika kelas membutuhkan partisipasinya." },
      { elemen: "relasi_sosial", positif: "Dafah dapat berinteraksi dengan baik dalam lingkungan pertemanan.", dukungan: "Ia diharapkan terus menjaga komunikasi yang santun dan kerja sama yang nyaman." },
      { elemen: "sikap_karakter", positif: "Dafah menunjukkan kemampuan menyesuaikan diri dengan kegiatan kelas.", dukungan: "Dengan perhatian dan konsistensi yang lebih baik, potensinya dapat berkembang maksimal." },
    ],
  },
  {
    nama: "Muhammad Mukti Bakrie",
    items: [
      { elemen: "relasi_sosial", positif: "Mukti menunjukkan kemampuan untuk menjalin pertemanan dan berada dalam kebersamaan kelas.", dukungan: "Kepedulian dapat terus ditumbuhkan melalui kebiasaan mendengarkan dan saling membantu." },
      { elemen: "sikap_karakter", positif: "Mukti memiliki kesempatan untuk mengembangkan kemandirian dan tanggung jawab.", dukungan: "Semoga ia semakin konsisten menyelesaikan hal-hal yang menjadi tanggung jawabnya." },
      { elemen: "partisipasi", positif: "Mukti memiliki pemikiran yang dapat dibagikan dalam kegiatan kelas.", dukungan: "Kontribusi kecil yang diberikan secara konsisten akan berarti bagi perkembangan diri dan kelas." },
    ],
  },
  {
    nama: "Muhammad Nur Rachmadillah",
    items: [
      { elemen: "sikap_karakter", positif: "Rachmadillah menunjukkan sikap yang cukup baik dalam mengikuti proses di kelas.", dukungan: "Potensinya dapat berkembang melalui kebiasaan belajar teratur dan kemauan memperbaiki diri." },
      { elemen: "partisipasi", positif: "Rachmadillah memiliki kesempatan untuk mengambil peran lebih aktif dalam kegiatan kelas.", dukungan: "Kesediaan mencoba akan membantu menumbuhkan rasa percaya dirinya." },
      { elemen: "relasi_sosial", positif: "Rachmadillah mampu menjadi bagian dari lingkungan pertemanan kelas.", dukungan: "Semoga ia terus mengembangkan komunikasi yang terbuka, hangat, dan saling menghargai." },
    ],
  },
  {
    nama: "Muhammad Sofyani",
    items: [
      { elemen: "relasi_sosial", positif: "Sofyani dapat berinteraksi dan bekerja bersama teman-temannya dengan cukup baik.", dukungan: "Sikap menghargai perbedaan perlu terus dijaga agar relasinya semakin positif." },
      { elemen: "partisipasi", positif: "Sofyani memiliki kemampuan yang dapat semakin terlihat melalui keterlibatan dalam kegiatan kelas.", dukungan: "Ia perlu memperoleh ruang untuk mencoba tanpa takut melakukan kesalahan." },
      { elemen: "sikap_karakter", positif: "Sofyani menunjukkan proses perkembangan yang baik dalam menyesuaikan diri dengan kegiatan kelas.", dukungan: "Semoga ia semakin konsisten menjaga tanggung jawab dan semangat belajar." },
    ],
  },
  {
    nama: "Nandita Rona Ayu Wandira",
    items: [
      { elemen: "relasi_sosial", positif: "Nandita menunjukkan sikap yang baik dalam berinteraksi dengan lingkungan kelas.", dukungan: "Ia dapat terus mengembangkan kerja sama dan memperluas pertemanan dengan tetap menjadi dirinya sendiri." },
      { elemen: "sikap_karakter", positif: "Nandita memiliki pembawaan yang tenang dan berpotensi menjadi pribadi yang dapat dipercaya.", dukungan: "Semoga ia semakin berani menunjukkan kemampuan dan menyampaikan pemikirannya." },
      { elemen: "partisipasi", positif: "Nandita memiliki kemampuan yang dapat memberi warna dalam kegiatan kelas.", dukungan: "Keterlibatan bertahap diharapkan membantu keberaniannya terus tumbuh." },
    ],
  },
  {
    nama: "Pira Yuniar",
    items: [
      { elemen: "partisipasi", positif: "Pira menunjukkan kemauan mengikuti kegiatan kelas dan memiliki kesempatan untuk berkembang lebih jauh.", dukungan: "Semoga ia semakin aktif bertanya dan menyampaikan pendapat." },
      { elemen: "relasi_sosial", positif: "Pira dapat membangun hubungan yang baik dengan teman-teman di sekitarnya.", dukungan: "Kehangatan berkomunikasinya dapat terus dikembangkan agar pertemanannya semakin luas." },
      { elemen: "sikap_karakter", positif: "Pira memiliki potensi yang dapat bertumbuh melalui ketekunan dan rasa percaya diri.", dukungan: "Ia perlu terus mengapresiasi setiap kemajuan kecil yang berhasil dilakukan." },
    ],
  },
  {
    nama: "Putri Aisyah Agus Ningtyas",
    items: [
      { elemen: "sikap_karakter", positif: "Putri menunjukkan sikap yang cukup tertib dalam mengikuti kegiatan kelas.", dukungan: "Ia dapat terus berkembang menjadi pribadi yang semakin mandiri dan bertanggung jawab." },
      { elemen: "relasi_sosial", positif: "Putri mampu menjaga komunikasi yang baik dengan teman-temannya.", dukungan: "Semoga ia terus menumbuhkan kepedulian dan keberanian bekerja sama dengan lebih banyak teman." },
      { elemen: "partisipasi", positif: "Pendapat dan kemampuan Putri layak memperoleh ruang dalam kegiatan kelas.", dukungan: "Ia dapat semakin berkembang melalui keterlibatan aktif dalam diskusi maupun kegiatan bersama." },
    ],
  },
  {
    nama: "Rahma Nur Akmal",
    items: [
      { elemen: "relasi_sosial", positif: "Rahma menunjukkan sikap yang ramah dan dapat membangun hubungan yang nyaman dengan lingkungan pertemanannya." },
      { elemen: "partisipasi", positif: "Rahma telah mengikuti proses pembelajaran dengan cukup baik.", dukungan: "Semoga ia semakin percaya diri mengajukan pertanyaan, menyampaikan jawaban, dan mengambil peran dalam kelompok." },
      { elemen: "sikap_karakter", positif: "Rahma memiliki potensi untuk berkembang melalui kebiasaan yang konsisten dan kemauan terus belajar.", dukungan: "Sikap positif yang dimilikinya perlu terus dijaga dan diperkuat." },
    ],
  },
  {
    nama: "Sabriansyah",
    items: [
      { elemen: "sikap_karakter", positif: "Sabriansyah menunjukkan kemampuan mengikuti kegiatan kelas dan menyesuaikan diri dengan lingkungan belajar.", dukungan: "Semoga ia semakin konsisten menjaga tanggung jawab serta perhatian selama pembelajaran." },
      { elemen: "partisipasi", positif: "Sabriansyah memiliki kemampuan yang dapat ditunjukkan melalui kegiatan kelas.", dukungan: "Keberanian mengambil inisiatif akan membantunya semakin dapat diandalkan." },
      { elemen: "relasi_sosial", positif: "Sabriansyah dapat membangun relasi yang baik bersama teman-temannya.", dukungan: "Ia diharapkan terus menjaga komunikasi yang ramah, terbuka, dan menghargai orang lain." },
    ],
  },
  {
    nama: "Selvia Aulia",
    items: [
      { elemen: "relasi_sosial", positif: "Selvia mampu menjadi bagian yang baik dalam lingkungan pertemanan kelas.", dukungan: "Ia dapat terus mengembangkan sikap saling mendukung dan berinteraksi dengan teman yang berbeda." },
      { elemen: "sikap_karakter", positif: "Selvia menunjukkan sikap yang tenang dalam menjalani kegiatan sekolah.", dukungan: "Semoga ia semakin yakin terhadap kemampuan dirinya dan berani mencoba hal baru yang positif." },
      { elemen: "partisipasi", positif: "Selvia memiliki potensi yang dapat terlihat melalui keterlibatan dalam diskusi dan kegiatan kelas.", dukungan: "Dukungan bertahap diharapkan membantu keberaniannya terus tumbuh." },
    ],
  },
  {
    nama: "Sitti Sarah",
    items: [
      { elemen: "partisipasi", positif: "Sarah menunjukkan kemauan mengikuti kegiatan belajar dan memiliki ruang untuk berkontribusi lebih banyak.", dukungan: "Semoga ia semakin berani membagikan pemikiran serta kemampuan yang dimilikinya." },
      { elemen: "sikap_karakter", positif: "Sarah memiliki pembawaan yang baik dan dapat mengembangkan kemandirian dalam menjalankan tanggung jawab.", dukungan: "Ketekunan yang dijaga secara konsisten akan mendukung perkembangannya." },
      { elemen: "relasi_sosial", positif: "Sarah dapat berinteraksi dengan baik bersama teman-teman di sekitarnya.", dukungan: "Semoga ia terus membangun relasi yang hangat dan saling menghargai." },
    ],
  },
  {
    nama: "Sonia Ambarwati",
    items: [
      { elemen: "relasi_sosial", positif: "Sonia menunjukkan kemampuan menjalin komunikasi yang baik dalam lingkungan kelas.", dukungan: "Sikap ramah dan keterbukaannya dapat menjadi dasar pertemanan yang semakin luas." },
      { elemen: "sikap_karakter", positif: "Sonia memiliki potensi yang dapat tumbuh melalui rasa percaya diri dan kesungguhan menjalankan tanggung jawab." },
      { elemen: "partisipasi", positif: "Setiap kontribusi Sonia merupakan bagian berharga bagi kelas.", dukungan: "Ia dapat semakin berkembang dengan mengambil kesempatan bertanya, berdiskusi, dan terlibat dalam kegiatan bersama." },
    ],
  },
  {
    nama: "Wahyu Candra Maulana",
    items: [
      { elemen: "sikap_karakter", positif: "Wahyu menunjukkan kemampuan menyesuaikan diri dengan kegiatan dan lingkungan kelas.", dukungan: "Ia dapat terus mengembangkan kedisiplinan serta kesungguhan menjalankan tanggung jawab belajar." },
      { elemen: "relasi_sosial", positif: "Wahyu mampu membangun pergaulan dengan teman-temannya.", dukungan: "Semoga ia menjaga komunikasi positif dan mendukung suasana kelas yang nyaman." },
      { elemen: "partisipasi", positif: "Wahyu memiliki gagasan dan keterampilan yang dapat dikembangkan.", dukungan: "Inisiatif dan keberanian mencoba akan membantu kemampuannya semakin terlihat." },
    ],
  },
  {
    nama: "Zidhan Nazad",
    items: [
      { elemen: "relasi_sosial", positif: "Zidhan dapat berinteraksi dan menjadi bagian dari lingkungan pertemanan kelas dengan baik.", dukungan: "Ia diharapkan terus membangun hubungan yang terbuka dan saling mendukung." },
      { elemen: "partisipasi", positif: "Zidhan memiliki potensi untuk memberi kontribusi lebih besar dalam pembelajaran dan kegiatan kelas.", dukungan: "Semoga ia semakin percaya diri menyampaikan pendapat dan mengambil tanggung jawab." },
      { elemen: "sikap_karakter", positif: "Zidhan menunjukkan proses perkembangan yang positif dalam menjalani kegiatan sekolah.", dukungan: "Dengan konsistensi dan kemauan belajar, ia dapat terus bertumbuh menjadi pribadi yang mandiri." },
    ],
  },
];

/**
 * Catatan generik yang dibedakan untuk setiap siswa. Urutannya harus sama
 * dengan `data`; bagian ini sengaja tidak menilai kualitas iman atau memberi
 * diagnosis, hanya mencatat keterlibatan yang terlihat dalam kegiatan sekolah.
 */
const IBADAH_PER_SISWA = [
  "Ahmad mengikuti kegiatan keagamaan di sekolah dengan baik dan menunjukkan sikap tertib selama kegiatan berlangsung. Semoga kebiasaan positif ini terus tumbuh dalam kesehariannya.",
  "Anas dapat mengikuti kegiatan keagamaan dengan tenang dan baik. Sikapnya selama kegiatan menjadi dasar yang positif untuk terus membangun kesadaran beribadah dan berbuat baik kepada sesama.",
  "Andika mengikuti kegiatan keagamaan sekolah dengan cukup baik dan mampu menjaga ketertiban. Semoga ia terus membawa nilai-nilai kebaikan tersebut dalam pergaulan sehari-hari.",
  "Asyifah menunjukkan keterlibatan yang baik ketika mengikuti kegiatan keagamaan di sekolah. Semoga semangat positifnya juga terus tercermin melalui sikap santun dan kepedulian kepada sesama.",
  "Aulia mampu mengikuti kegiatan keagamaan dengan baik dan tertib. Kebiasaan ini dapat terus dijaga sebagai bagian dari perkembangan karakter dan tanggung jawab pribadinya.",
  "Azzahra mengikuti kegiatan keagamaan sekolah dengan antusias dan cukup tertib. Semoga energinya yang positif semakin terarah pada kebiasaan ibadah dan hubungan yang baik dengan orang lain.",
  "Bagas dapat mengikuti kegiatan keagamaan dengan baik serta menunjukkan perhatian selama kegiatan berlangsung. Semoga rasa ingin tahunya turut memperkuat pemahaman dan kebiasaan baiknya.",
  "Dzaqira mengikuti kegiatan keagamaan di sekolah dengan tenang dan tertib. Semoga kebiasaan baik ini semakin menumbuhkan keyakinan diri dan kepeduliannya kepada lingkungan sekitar.",
  "Elina dapat mengikuti kegiatan keagamaan dengan baik dan menjaga sikap selama kegiatan. Semoga nilai kebersamaan dan saling menghargai terus hadir dalam interaksinya dengan teman-teman.",
  "Ronald menunjukkan keterlibatan yang baik dalam kegiatan keagamaan dan mampu menjaga ketertiban. Sikapnya yang suka mengingatkan teman menjadi bentuk kepedulian yang perlu terus dijaga dengan cara yang hangat.",
  "Hasrul mengikuti kegiatan keagamaan sekolah dengan semangat dan cukup tertib. Semoga energi positifnya terus diarahkan untuk membangun kebiasaan ibadah dan komunikasi yang baik.",
  "Jahra mampu mengikuti kegiatan keagamaan dengan baik dan menunjukkan sikap yang tenang. Kepeduliannya kepada teman menjadi bagian positif dari cara ia menerapkan nilai kebaikan dalam keseharian.",
  "Kevin mengikuti kegiatan keagamaan di sekolah dengan baik dan dapat menjaga ketertiban. Semoga rasa tanggung jawabnya terus berkembang bersama kebiasaan berbicara dan bersikap yang baik.",
  "Lailatul dapat mengikuti kegiatan keagamaan dengan baik. Semoga keterlibatan ini terus berkembang menjadi kebiasaan yang konsisten serta tercermin dalam sikap positif kepada sesama.",
  "Fathir mengikuti kegiatan keagamaan sekolah dengan cukup baik dan mampu menyesuaikan diri selama kegiatan. Semoga ia semakin konsisten menjaga kebiasaan baik ini dalam kesehariannya.",
  "Maulida menunjukkan sikap yang tenang dan tertib ketika mengikuti kegiatan keagamaan. Semoga kebiasaan tersebut terus mendukung pertumbuhan karakter dan kepeduliannya kepada orang lain.",
  "Mila dapat mengikuti kegiatan keagamaan dengan baik serta menjaga sikap selama kegiatan berlangsung. Semoga nilai-nilai positif yang diperoleh semakin terlihat dalam kesehariannya.",
  "Akil mengikuti kegiatan keagamaan sekolah dengan tenang dan cukup tertib. Semoga keterlibatannya terus menumbuhkan kesadaran untuk menjaga ibadah dan hubungan baik dengan sesama.",
  "Dafah mampu mengikuti kegiatan keagamaan dengan baik dan menunjukkan sikap yang sesuai selama kegiatan. Kebiasaan ini dapat terus dikembangkan dengan kesungguhan dan konsistensi.",
  "Mukti mengikuti kegiatan keagamaan di sekolah dengan cukup baik. Semoga ia terus menjaga keterlibatan tersebut sekaligus menerapkan sikap saling membantu dalam kehidupan kelas.",
  "Rachmadillah dapat mengikuti kegiatan keagamaan dengan baik dan tertib. Semoga kebiasaan positif ini semakin menguatkan tanggung jawabnya terhadap diri sendiri dan lingkungan sekitar.",
  "Sofyani mengikuti kegiatan keagamaan sekolah dengan sikap yang baik. Semoga ia terus menjaga kebiasaan tersebut dan menghubungkannya dengan perilaku santun serta saling menghargai.",
  "Nandita mampu mengikuti kegiatan keagamaan dengan tenang dan tertib. Semoga keterlibatannya terus berkembang menjadi kebiasaan baik yang dilakukan dengan kesadaran pribadi.",
  "Pira mengikuti kegiatan keagamaan di sekolah dengan baik dan menunjukkan kesiapan selama kegiatan. Semoga kebiasaan ini mendukung pertumbuhan sikap positif dan kepeduliannya kepada sesama.",
  "Putri dapat mengikuti kegiatan keagamaan dengan tertib dan penuh perhatian. Semoga nilai-nilai kebaikan yang diterimanya terus diwujudkan melalui tanggung jawab dan hubungan yang harmonis.",
  "Rahma menunjukkan keterlibatan yang baik dalam kegiatan keagamaan sekolah. Sikap tenang dan tertibnya dapat terus dipertahankan sebagai bagian dari kebiasaan positif sehari-hari.",
  "Sabriansyah mampu mengikuti kegiatan keagamaan dengan baik dan menjaga ketertiban. Semoga ia terus membangun konsistensi serta menerapkan nilai kebaikan dalam pergaulannya.",
  "Selvia mengikuti kegiatan keagamaan sekolah dengan tenang dan baik. Semoga kebiasaan positif ini terus tumbuh serta memperkuat sikap peduli dan saling menghargai.",
  "Sarah dapat mengikuti kegiatan keagamaan dengan baik dan menunjukkan sikap tertib. Semoga keterlibatannya semakin membangun kesadaran pribadi untuk menjaga ibadah dan akhlak sehari-hari.",
  "Sonia mampu mengikuti kegiatan keagamaan di sekolah dengan baik. Semoga semangat tersebut terus dipelihara dan tercermin melalui sikap ramah, bertanggung jawab, dan menghargai orang lain.",
  "Wahyu mengikuti kegiatan keagamaan sekolah dengan cukup tertib dan menunjukkan sikap yang baik. Semoga ia semakin konsisten membawa nilai-nilai positif itu dalam kegiatan belajar dan pergaulan.",
  "Zidhan dapat mengikuti kegiatan keagamaan dengan baik serta menjaga ketertiban selama kegiatan. Semoga kebiasaan ini terus berkembang bersama sikap bertanggung jawab dan kepedulian kepada sesama.",
] as const;

async function main() {
  if (IBADAH_PER_SISWA.length !== data.length) {
    throw new Error("Jumlah catatan ibadah tidak sama dengan jumlah siswa pada seed.");
  }

  const [tahunAktif] = await db
    .select({ id: tahunAjaran.id, nama: tahunAjaran.nama })
    .from(tahunAjaran)
    .where(eq(tahunAjaran.aktif, true))
    .limit(1);
  if (!tahunAktif) throw new Error("Tidak ada tahun ajaran aktif.");

  const [targetKelas] = await db
    .select({ id: kelas.id, nama: kelas.nama, waliKelasId: kelas.waliKelasId })
    .from(kelas)
    .where(and(eq(kelas.tahunAjaranId, tahunAktif.id), ilike(kelas.nama, KELAS)))
    .limit(1);
  if (!targetKelas) throw new Error(`Kelas ${KELAS} tidak ditemukan pada tahun ajaran aktif.`);

  let penulisId = targetKelas.waliKelasId;
  if (!penulisId) {
    const [admin] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, "admin"), eq(users.aktif, true)))
      .limit(1);
    penulisId = admin?.id ?? null;
  }
  if (!penulisId) throw new Error("Kelas tidak memiliki wali dan admin aktif tidak ditemukan.");

  const [ibadahAda] = await db
    .select({ id: elemenKustom.id })
    .from(elemenKustom)
    .where(eq(elemenKustom.kode, KODE_IBADAH))
    .limit(1);
  if (!ibadahAda) {
    await db.insert(elemenKustom).values({
      kode: KODE_IBADAH,
      label: "Kesadaran Beribadah dan Bermuamalah",
      deskripsi: "Kesadaran menjalankan ibadah dan menerapkan akhlak baik dalam hubungan dengan sesama.",
      pemanduPositif: "Kebiasaan baik apa yang terlihat dalam ibadah dan interaksinya dengan sesama?",
      pemanduDukungan: "Dukungan apa yang dapat membantu kesadarannya terus bertumbuh?",
      dibuatOleh: penulisId,
      aktif: true,
    });
  }

  const daftarSiswa = await db
    .select({ id: siswa.id, nama: siswa.nama })
    .from(siswa)
    .where(and(eq(siswa.kelasId, targetKelas.id), eq(siswa.aktif, true)));
  const siswaByNama = new Map(daftarSiswa.map((s) => [s.nama.trim().toLocaleLowerCase("id-ID"), s]));

  let ditambahkan = 0;
  let diperbarui = 0;
  const finalDilindungi: string[] = [];
  const tidakDitemukan: string[] = [];

  for (const [dataIndex, entri] of data.entries()) {
    const target = siswaByNama.get(entri.nama.toLocaleLowerCase("id-ID"));
    if (!target) {
      tidakDitemukan.push(entri.nama);
      continue;
    }

    const [existing] = await db
      .select({ id: raporJiwa.id, status: raporJiwa.status })
      .from(raporJiwa)
      .where(
        and(
          eq(raporJiwa.siswaId, target.id),
          eq(raporJiwa.bulan, BULAN),
          eq(raporJiwa.tahun, TAHUN)
        )
      )
      .limit(1);
    if (existing?.status === "final") {
      finalDilindungi.push(entri.nama);
      continue;
    }

    // Elemen ibadah dibuat untuk semua siswa. Bila data lama memuat elemen
    // tersebut, gunakan versi generik per siswa di bawah sebagai sumber utama.
    const items = [
      ...entri.items.filter((item) => item.elemen !== KODE_IBADAH),
      {
        elemen: KODE_IBADAH,
        positif: IBADAH_PER_SISWA[dataIndex],
      } satisfies Item,
    ];

    const itemValues = (raporJiwaId: string) =>
      items.map((item, urutan) => ({
        raporJiwaId,
        elemen: item.elemen,
        teksPositif: item.positif,
        teksDukungan: item.dukungan ?? null,
        urutan,
      }));

    if (existing) {
      // Neon menjalankan batch sebagai satu transaksi sehingga isi draft lama
      // tidak hilang bila salah satu query pembaruan gagal.
      await db.batch([
        db
          .update(raporJiwa)
          .set({
            momenSpesifik: entri.momen ?? "",
            status: "draft",
            finalizedAt: null,
            ditulisOleh: penulisId,
            updatedAt: new Date(),
          })
          .where(eq(raporJiwa.id, existing.id)),
        db.delete(raporJiwaItem).where(eq(raporJiwaItem.raporJiwaId, existing.id)),
        db.insert(raporJiwaItem).values(itemValues(existing.id)),
      ]);
      diperbarui++;
      continue;
    }

    const [rapor] = await db
      .insert(raporJiwa)
      .values({
        siswaId: target.id,
        bulan: BULAN,
        tahun: TAHUN,
        momenSpesifik: entri.momen ?? "",
        status: "draft",
        ditulisOleh: penulisId,
      })
      .returning({ id: raporJiwa.id });

    try {
      await db.insert(raporJiwaItem).values(itemValues(rapor.id));
      ditambahkan++;
    } catch (error) {
      // Neon HTTP tidak menyediakan transaksi interaktif; pulihkan header agar
      // kegagalan item tidak meninggalkan rapor kosong.
      await db.delete(raporJiwa).where(eq(raporJiwa.id, rapor.id));
      throw error;
    }
  }

  const [hasil] = await db
    .select({ jumlah: sql<number>`count(*)::int` })
    .from(raporJiwa)
    .innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId))
    .where(
      and(
        eq(siswa.kelasId, targetKelas.id),
        eq(raporJiwa.bulan, BULAN),
        eq(raporJiwa.tahun, TAHUN)
      )
    );

  console.log(JSON.stringify({
    kelas: targetKelas.nama,
    tahunAjaran: tahunAktif.nama,
    periode: `${BULAN}/${TAHUN}`,
    statusBaru: "draft",
    ditambahkan,
    diperbarui,
    finalDilindungi,
    tidakDitemukan,
    totalEntriPeriodeDiServer: hasil?.jumlah ?? 0,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
