# IRONMAN GYM — Spor Salonu Yönetim ve Randevu Sistemi (WordPress)

**Geliştirici:** Bekir Abbud  
**Platform:** WordPress (Astra Teması) + Özel PHP Eklentisi + Three.js 3D  

## Proje Özellikleri
- **3D İnteraktif Deneyim (Three.js):** Ana sayfada 3D ekipman ve anatomik kas analizi, Tesis Olanakları sayfasında 3 katlı interaktif 3D kat planı (`tesis-3d.js`).
- **Online Randevu & E-Posta Bildirimi:** Easy Appointments + WP Mail SMTP ile salon, hizmet ve antrenör bazlı anlık randevu sistemi.
- **Özel Yönetim Paneli (`[ironman_admin_panel]`):** Yalnızca yöneticilere özel; başvuruları listeleme, arama, filtreleme, onaylama, bekletme, iptal etme ve kayıtlı üyeleri takip etme (`wp-content/plugins/ironman-pro`).
- **Üyelik ve Yetki Ayrımı (`Ultimate Member` + `[ironman_randevularim]`):** Üyelere özel BMI/kalori hesaplayıcı erişimi ve kişisel randevu takip ekranı.
- **Salon Kiralama Hesaplayıcı:** Saatlik ücret, ek hizmetler ve 4+ saat %15 indirim hesaplayan dinamik araç (`salonlar-calc.js`).
- **Açık / Koyu Mod & Erişilebilirlik:** Tüm sitede çalışan Light/Dark tema geçişi ve erişilebilirlik desteği.
- **İletişim:** WPForms iletişim formu, Google Maps konumu ve SSS bölümü.

## Kurulum (XAMPP)
1. Proje dosyalarını `C:\xampp\htdocs\spor` klasörüne kopyalayın.
2. phpMyAdmin üzerinden `spor` adında bir veritabanı oluşturun ve `backup/spor.sql` dosyasını içe aktarın (Import).
3. XAMPP üzerinden **Apache** ve **MySQL** servislerini başlatıp tarayıcıdan `http://localhost/spor` adresine gidin.
4. İsteğe bağlı olarak WordPress panelinden **Araçlar → İçe Aktar** yoluyla `backup/` içindeki `.xml` dosyasını yükleyebilirsiniz.