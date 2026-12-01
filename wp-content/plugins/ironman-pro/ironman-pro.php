<?php
/*
Plugin Name: IRONMAN GYM Pro Ozellikler
Description: Admin Yonetim Paneli, Uye Randevu Takibi, Uyelere Ozel BMI Kilidi ve Acik/Koyu Mod.
Version: 1.0
Author: Bekir Abbud
*/

if (!defined('ABSPATH')) {
    exit;
}

/* ===== YARDIMCI: GIRIS / KAYIT / RANDEVU LINKLERI ===== */
function ironman_get_urls() {
    $login_url = wp_login_url();
    $reg_url   = wp_registration_url();

    if (function_exists('um_get_core_page')) {
        $um_login = um_get_core_page('login');
        $um_reg   = um_get_core_page('register');
        if (!empty($um_login)) $login_url = $um_login;
        if (!empty($um_reg))   $reg_url   = $um_reg;
    }

    $my_page = get_page_by_path('randevularim');
    $book_page = get_page_by_path('online-randevu');

    return array(
        'login'    => $login_url,
        'register' => $reg_url,
        'bookings' => $my_page ? get_permalink($my_page->ID) : home_url('/randevularim/'),
        'book_new' => $book_page ? get_permalink($book_page->ID) : home_url('/online-randevu/'),
    );
}

/* ===== CSS VE JS DOSYALARINI YUKLE ===== */
add_action('wp_enqueue_scripts', function () {
    $base = plugin_dir_url(__FILE__);
    wp_enqueue_style('ironman-pro-css', $base . 'ironman-style.css', array(), '1.0.3');
    wp_enqueue_script('ironman-pro-js', $base . 'ironman-script.js', array(), '1.0.3', true);

    $user = wp_get_current_user();
    $urls = ironman_get_urls();

    wp_localize_script('ironman-pro-js', 'IRONMAN_DATA', array(
        'loggedIn'      => is_user_logged_in(),
        'isAdmin'       => current_user_can('manage_options'),
        'userName'      => is_user_logged_in() ? ($user->display_name ?: $user->user_login) : '',
        'userEmail'     => is_user_logged_in() ? $user->user_email : '',
        'loginUrl'      => $urls['login'],
        'registerUrl'   => $urls['register'],
        'myBookingsUrl' => $urls['bookings'],
    ));
}, 99);

/* Sayfa yuklenmeden once secili temayi uygula (titremeyi onler) */
add_action('wp_head', function () {
    echo "<script>(function(){try{if(localStorage.getItem('ironman_theme')==='light'){document.documentElement.classList.add('im-light-mode');}}catch(e){}})();</script>\n";
}, 1);

/* Yonetim Paneli linkini admin olmayan kullanicilardan menude gizle */
add_filter('wp_nav_menu_objects', function ($items) {
    if (current_user_can('manage_options')) {
        return $items;
    }
    foreach ($items as $k => $item) {
        if (
            stripos($item->url, 'yonetim-paneli') !== false ||
            stripos($item->title, 'Yönetim Paneli') !== false ||
            stripos($item->title, 'Admin Panel') !== false
        ) {
            unset($items[$k]);
        }
    }
    return $items;
});

/* ===== EASY APPOINTMENTS VERILERINI GUVENLI CEKME ===== */
/* ===== EASY APPOINTMENTS VERILERINI GUVENLI CEKME ===== */
function ironman_get_ea_appointments($filter_user = null) {
    global $wpdb;
    $p = $wpdb->prefix;
    $t_app = $p . 'ea_appointments';

    if ($wpdb->get_var($wpdb->prepare("SHOW TABLES LIKE %s", $t_app)) !== $t_app) {
        return array();
    }

    $rows = $wpdb->get_results("SELECT * FROM {$t_app} ORDER BY id DESC");
    if (empty($rows)) {
        return array();
    }

    $load_map = function ($table) use ($wpdb) {
        $map = array();
        if ($wpdb->get_var($wpdb->prepare("SHOW TABLES LIKE %s", $table)) === $table) {
            $items = $wpdb->get_results("SELECT id, name FROM {$table}");
            if (!empty($items)) {
                foreach ($items as $it) {
                    $map[$it->id] = $it->name;
                }
            }
        }
        return $map;
    };

    $loc_map = $load_map($p . 'ea_locations');
    $srv_map = $load_map($p . 'ea_services');
    $wrk_map = $load_map($p . 'ea_staff');
    if (empty($wrk_map)) {
        $wrk_map = $load_map($p . 'ea_workers');
    }

    $t_fld  = $p . 'ea_fields';
    $t_meta = $p . 'ea_meta_fields';
    $field_map = array();

    if (
        $wpdb->get_var($wpdb->prepare("SHOW TABLES LIKE %s", $t_fld)) === $t_fld &&
        $wpdb->get_var($wpdb->prepare("SHOW TABLES LIKE %s", $t_meta)) === $t_meta
    ) {
        $fields = $wpdb->get_results("
            SELECT f.app_id, f.value, m.slug, m.label
            FROM {$t_fld} f
            LEFT JOIN {$t_meta} m ON f.field_id = m.id
        ");
        if (!empty($fields)) {
            foreach ($fields as $f) {
                $slug = strtolower(trim((string) $f->slug));
                $lbl  = strtolower(trim((string) $f->label));
                $val  = trim((string) $f->value);
                if ($val === '') continue;

                if ($slug === 'email' || strpos($lbl, 'mail') !== false || strpos($lbl, 'posta') !== false) {
                    $field_map[$f->app_id]['email'] = $val;
                } elseif ($slug === 'phone' || strpos($lbl, 'phone') !== false || strpos($lbl, 'tel') !== false) {
                    $field_map[$f->app_id]['phone'] = $val;
                } elseif ($slug === 'name' || strpos($lbl, 'name') !== false || strpos($lbl, 'ad') !== false) {
                    $field_map[$f->app_id]['name'] = $val;
                } elseif ($slug === 'description' || strpos($lbl, 'not') !== false || strpos($lbl, 'desc') !== false) {
                    $field_map[$f->app_id]['description'] = $val;
                }
            }
        }
    }

    $result = array();
    foreach ($rows as $r) {
        $fm = isset($field_map[$r->id]) ? $field_map[$r->id] : array();

        $r->location_name = isset($loc_map[$r->location]) ? $loc_map[$r->location] : ('Salon #' . $r->location);
        $r->service_name  = isset($srv_map[$r->service])  ? $srv_map[$r->service]  : ('Hizmet #' . $r->service);
        $r->worker_name   = isset($wrk_map[$r->worker])   ? $wrk_map[$r->worker]   : ('Antrenör #' . $r->worker);

        $r->cust_name  = !empty($fm['name'])  ? $fm['name']  : (!empty($r->name) ? $r->name : 'Belirtilmedi');
        $r->cust_email = !empty($fm['email']) ? $fm['email'] : (!empty($r->email) ? $r->email : '');
        $r->cust_phone = !empty($fm['phone']) ? $fm['phone'] : (!empty($r->phone) ? $r->phone : '-');
        $r->cust_note  = !empty($fm['description']) ? $fm['description'] : (!empty($r->description) ? $r->description : '');

        if ($filter_user instanceof WP_User) {
            $uid_match   = (!empty($r->user) && intval($r->user) === intval($filter_user->ID));
            $email_match = (!empty($r->cust_email) && strtolower(trim($r->cust_email)) === strtolower(trim($filter_user->user_email)));
            if (!$uid_match && !$email_match) {
                continue;
            }
        }
        $result[] = $r;
    }

    return $result;
}

function ironman_status_meta($status) {
    $st = strtolower(trim((string) $status));
    $map = array(
        'confirmed'   => array('Onaylandı', 'confirmed'),
        'pending'     => array('Beklemede', 'pending'),
        'cancelled'   => array('İptal Edildi', 'cancelled'),
        'reservation' => array('Rezervasyon', 'reservation'),
        'abandoned'   => array('Tamamlanmadı', 'cancelled'),
    );
    return isset($map[$st]) ? $map[$st] : array(ucfirst($st ?: 'Beklemede'), 'pending');
}

/* =========================================================
   1. SHORTCODE: [ironman_admin_panel]  (ADMIN PANELI)
   ========================================================= */
add_shortcode('ironman_admin_panel', function () {
    $urls = ironman_get_urls();

    if (!is_user_logged_in() || !current_user_can('manage_options')) {
        return '<div class="im-wrap"><div class="im-container"><div class="im-lock-card">'
            . '<div class="im-lock-icon">🔒</div>'
            . '<h2>Yönetici Erişimi Gerekli</h2>'
            . '<p>Bu yönetim paneli yalnızca <strong>IRONMAN GYM</strong> yöneticileri tarafından görüntülenebilir.</p>'
            . '<div class="im-lock-btns">'
            . '<a href="' . esc_url($urls['login']) . '" class="im-btn im-btn-neon">YÖNETİCİ GİRİŞİ YAP</a>'
            . '<a href="' . esc_url(home_url('/')) . '" class="im-btn im-btn-ghost">ANA SAYFAYA DÖN</a>'
            . '</div></div></div></div>';
    }

    global $wpdb;
    $t_app = $wpdb->prefix . 'ea_appointments';
    $t_fld = $wpdb->prefix . 'ea_fields';
    $notice = '';

    /* Durum guncelleme veya silme islemi */
    if (isset($_POST['im_admin_nonce']) && wp_verify_nonce($_POST['im_admin_nonce'], 'im_admin_action')) {
        $app_id = isset($_POST['im_app_id']) ? intval($_POST['im_app_id']) : 0;
        $action = isset($_POST['im_action']) ? sanitize_text_field($_POST['im_action']) : '';

        if ($app_id > 0) {
            if ($action === 'delete') {
                $wpdb->delete($t_app, array('id' => $app_id), array('%d'));
                $wpdb->delete($t_fld, array('app_id' => $app_id), array('%d'));
                $notice = '#' . $app_id . ' numaralı başvuru kalıcı olarak silindi.';
            } elseif (in_array($action, array('confirmed', 'pending', 'cancelled'), true)) {
                $wpdb->update($t_app, array('status' => $action), array('id' => $app_id), array('%s'), array('%d'));
                $meta = ironman_status_meta($action);
                $notice = '#' . $app_id . ' numaralı başvurunun durumu "' . $meta[0] . '" olarak güncellendi.';
            }
        }
    }

    $apps  = ironman_get_ea_appointments(null);
    $users = get_users(array('orderby' => 'registered', 'order' => 'DESC'));

    $total = count($apps);
    $cnt_pending = 0; $cnt_confirmed = 0; $cnt_cancelled = 0;
    $user_app_counts = array();

    foreach ($apps as $a) {
        $st = strtolower(trim((string) $a->status));
        if ($st === 'confirmed') $cnt_confirmed++;
        elseif ($st === 'cancelled' || $st === 'abandoned') $cnt_cancelled++;
        else $cnt_pending++;

        if (!empty($a->cust_email)) {
            $em = strtolower(trim($a->cust_email));
            $user_app_counts[$em] = isset($user_app_counts[$em]) ? $user_app_counts[$em] + 1 : 1;
        }
    }

    ob_start();
    ?>
    <div class="im-wrap">
      <div class="im-container">
        <div class="im-header">
          <div class="im-badge">IRONMAN GYM • YÖNETİCİ KONTROL MERKEZİ</div>
          <h1>YÖNETİM <span class="im-neon">PANELİ</span></h1>
          <p>Gelen tüm PT, grup dersi ve salon kiralama başvurularını görüntüleyin, onaylayın veya iptal edin; kayıtlı üyeleri anlık takip edin.</p>
        </div>

        <?php if ($notice !== '') : ?>
          <div class="im-notice">✓ <?php echo esc_html($notice); ?></div>
        <?php endif; ?>

        <div class="im-kpi-grid">
          <div class="im-kpi-card"><div class="im-kpi-num"><?php echo intval($total); ?></div><div class="im-kpi-lbl">Toplam Başvuru</div></div>
          <div class="im-kpi-card"><div class="im-kpi-num im-num-warn"><?php echo intval($cnt_pending); ?></div><div class="im-kpi-lbl">Onay Bekleyen</div></div>
          <div class="im-kpi-card"><div class="im-kpi-num"><?php echo intval($cnt_confirmed); ?></div><div class="im-kpi-lbl">Onaylanan</div></div>
          <div class="im-kpi-card"><div class="im-kpi-num im-num-danger"><?php echo intval($cnt_cancelled); ?></div><div class="im-kpi-lbl">İptal Edilen</div></div>
          <div class="im-kpi-card"><div class="im-kpi-num im-num-info"><?php echo count($users); ?></div><div class="im-kpi-lbl">Kayıtlı Üye</div></div>
        </div>

        <div class="im-tabs">
          <button type="button" class="im-tab-btn active" data-tab="apps">Randevu &amp; Başvurular (<?php echo intval($total); ?>)</button>
          <button type="button" class="im-tab-btn" data-tab="members">Kayıtlı Üyeler (<?php echo count($users); ?>)</button>
        </div>

        <!-- TAB 1: BASVURULAR -->
        <div class="im-tab-pane active" data-tab="apps">
          <div class="im-toolbar">
            <div class="im-filter-group">
              <button type="button" class="im-filter-pill active" data-status="all">Tümü</button>
              <button type="button" class="im-filter-pill" data-status="pending">Beklemede</button>
              <button type="button" class="im-filter-pill" data-status="confirmed">Onaylandı</button>
              <button type="button" class="im-filter-pill" data-status="cancelled">İptal Edildi</button>
            </div>
            <input type="text" class="im-search-input" placeholder="Ad, e-posta, salon veya antrenör ara...">
          </div>

          <div class="im-table-wrap">
            <?php if (empty($apps)) : ?>
              <div class="im-empty">Henüz kayıtlı randevu başvurusu bulunmuyor.</div>
            <?php else : ?>
              <table class="im-table">
                <thead>
                  <tr>
                    <th>#ID</th>
                    <th>Başvuran Bilgileri</th>
                    <th>Salon &amp; Hizmet</th>
                    <th>Antrenör</th>
                    <th>Tarih &amp; Saat</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($apps as $a) :
                    $meta = ironman_status_meta($a->status);
                    $filter_key = ($meta[1] === 'reservation') ? 'pending' : $meta[1];
                    $search_blob = strtolower($a->cust_name . ' ' . $a->cust_email . ' ' . $a->cust_phone . ' ' . $a->location_name . ' ' . $a->service_name . ' ' . $a->worker_name . ' ' . $a->date);
                  ?>
                    <tr class="im-app-row" data-status="<?php echo esc_attr($filter_key); ?>" data-search="<?php echo esc_attr($search_blob); ?>">
                      <td><strong>#<?php echo intval($a->id); ?></strong></td>
                      <td>
                        <div class="im-cell-main"><?php echo esc_html($a->cust_name); ?></div>
                        <div class="im-cell-sub"><?php echo esc_html($a->cust_email ?: 'E-posta yok'); ?></div>
                        <div class="im-cell-sub"><?php echo esc_html($a->cust_phone); ?></div>
                      </td>
                      <td>
                        <div class="im-cell-main"><?php echo esc_html($a->service_name ?: 'Hizmet'); ?></div>
                        <div class="im-cell-sub"><?php echo esc_html($a->location_name ?: 'Salon'); ?></div>
                      </td>
                      <td><strong><?php echo esc_html($a->worker_name ?: '-'); ?></strong></td>
                      <td>
                        <div class="im-cell-main"><?php echo esc_html($a->date); ?></div>
                        <div class="im-cell-sub"><?php echo esc_html(substr((string)$a->start, 0, 5) . ' - ' . substr((string)$a->end, 0, 5)); ?></div>
                      </td>
                      <td>
                        <span class="im-status im-st-<?php echo esc_attr($meta[1]); ?>"><?php echo esc_html($meta[0]); ?></span>
                      </td>
                      <td>
                        <form method="post" class="im-action-form">
                          <?php wp_nonce_field('im_admin_action', 'im_admin_nonce'); ?>
                          <input type="hidden" name="im_app_id" value="<?php echo intval($a->id); ?>">
                          <button type="submit" name="im_action" value="confirmed" class="im-act-btn im-act-ok" title="Onayla">Onayla</button>
                          <button type="submit" name="im_action" value="pending" class="im-act-btn im-act-wait" title="Beklemeye Al">Beklet</button>
                          <button type="submit" name="im_action" value="cancelled" class="im-act-btn im-act-no" title="İptal Et">İptal</button>
                          <button type="submit" name="im_action" value="delete" class="im-act-btn im-act-del" onclick="return confirm('Bu başvuruyu kalıcı olarak silmek istediğinize emin misiniz?');" title="Sil">Sil</button>
                        </form>
                      </td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            <?php endif; ?>
          </div>
        </div>

        <!-- TAB 2: KAYITLI UYELER -->
        <div class="im-tab-pane" data-tab="members">
          <div class="im-table-wrap">
            <table class="im-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ad Soyad / Kullanıcı</th>
                  <th>E-Posta</th>
                  <th>Rol</th>
                  <th>Kayıt Tarihi</th>
                  <th>Randevu Sayısı</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($users as $u) :
                  $em = strtolower(trim($u->user_email));
                  $u_cnt = isset($user_app_counts[$em]) ? $user_app_counts[$em] : 0;
                  $role_label = in_array('administrator', (array) $u->roles, true) ? 'Yönetici' : 'Üye';
                ?>
                  <tr>
                    <td>#<?php echo intval($u->ID); ?></td>
                    <td>
                      <div class="im-cell-main"><?php echo esc_html($u->display_name ?: $u->user_login); ?></div>
                      <div class="im-cell-sub">@<?php echo esc_html($u->user_login); ?></div>
                    </td>
                    <td><?php echo esc_html($u->user_email); ?></td>
                    <td><span class="im-status <?php echo ($role_label === 'Yönetici') ? 'im-st-confirmed' : 'im-st-reservation'; ?>"><?php echo esc_html($role_label); ?></span></td>
                    <td><?php echo esc_html(date('d.m.Y', strtotime($u->user_registered))); ?></td>
                    <td><strong><?php echo intval($u_cnt); ?> Randevu</strong></td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
    <?php
    return ob_get_clean();
});

/* =========================================================
   2. SHORTCODE: [ironman_randevularim]  (UYE RANDEVULARI)
   ========================================================= */
add_shortcode('ironman_randevularim', function () {
    $urls = ironman_get_urls();

    if (!is_user_logged_in()) {
        return '<div class="im-wrap"><div class="im-container"><div class="im-lock-card">'
            . '<div class="im-lock-icon">🔐</div>'
            . '<h2>Üyelere Özel Randevu Takibi</h2>'
            . '<p>Aktif randevularınızı, onay durumlarınızı ve size özel BMI analizlerini görmek için lütfen giriş yapın veya ücretsiz üye olun.</p>'
            . '<div class="im-lock-btns">'
            . '<a href="' . esc_url($urls['login']) . '" class="im-btn im-btn-neon">GİRİŞ YAP</a>'
            . '<a href="' . esc_url($urls['register']) . '" class="im-btn im-btn-ghost">ÜCRETSİZ KAYIT OL</a>'
            . '</div></div></div></div>';
    }

    $user = wp_get_current_user();
    $my_apps = ironman_get_ea_appointments($user);

    $cnt_ok = 0; $cnt_wait = 0;
    foreach ($my_apps as $a) {
        $st = strtolower(trim((string) $a->status));
        if ($st === 'confirmed') $cnt_ok++;
        elseif ($st === 'pending' || $st === 'reservation') $cnt_wait++;
    }

    ob_start();
    ?>
    <div class="im-wrap">
      <div class="im-container">
        <div class="im-header">
          <div class="im-badge">ÜYE PANELİ • HOŞ GELDİNİZ, <?php echo esc_html(strtoupper($user->display_name ?: $user->user_login)); ?></div>
          <h1>AKTİF <span class="im-neon">RANDEVULARIM</span></h1>
          <p>Hesabınız (<strong><?php echo esc_html($user->user_email); ?></strong>) ile oluşturduğunuz tüm PT seansları, grup dersleri ve salon kiralamalarının güncel durumunu buradan takip edebilirsiniz.</p>
        </div>

        <div class="im-kpi-grid im-kpi-3">
          <div class="im-kpi-card"><div class="im-kpi-num"><?php echo count($my_apps); ?></div><div class="im-kpi-lbl">Toplam Randevum</div></div>
          <div class="im-kpi-card"><div class="im-kpi-num"><?php echo intval($cnt_ok); ?></div><div class="im-kpi-lbl">Onaylanan</div></div>
          <div class="im-kpi-card"><div class="im-kpi-num im-num-warn"><?php echo intval($cnt_wait); ?></div><div class="im-kpi-lbl">Onay Bekleyen</div></div>
        </div>

        <?php if (empty($my_apps)) : ?>
          <div class="im-lock-card">
            <div class="im-lock-icon">📅</div>
            <h2>Henüz Kayıtlı Randevunuz Yok</h2>
            <p>Online randevu oluştururken üyelik e-posta adresinizi (<strong><?php echo esc_html($user->user_email); ?></strong>) kullandığınızda tüm randevularınız anında burada listelenir.</p>
            <div class="im-lock-btns">
              <a href="<?php echo esc_url($urls['book_new']); ?>" class="im-btn im-btn-neon">YENİ RANDEVU AL</a>
              <a href="<?php echo esc_url(home_url('/pt-egitmenler/')); ?>" class="im-btn im-btn-ghost">BMI HESAPLAYICIYA GİT</a>
            </div>
          </div>
        <?php else : ?>
          <div class="im-booking-grid">
            <?php foreach ($my_apps as $a) :
              $meta = ironman_status_meta($a->status);
            ?>
              <div class="im-booking-card">
                <div class="im-bk-top">
                  <span class="im-bk-id">Randevu #<?php echo intval($a->id); ?></span>
                  <span class="im-status im-st-<?php echo esc_attr($meta[1]); ?>"><?php echo esc_html($meta[0]); ?></span>
                </div>
                <h3><?php echo esc_html($a->service_name ?: 'Antrenman Seansı'); ?></h3>
                <div class="im-bk-meta">
                  <div><span>Salon:</span><strong><?php echo esc_html($a->location_name ?: '-'); ?></strong></div>
                  <div><span>Antrenör:</span><strong><?php echo esc_html($a->worker_name ?: '-'); ?></strong></div>
                  <div><span>Tarih:</span><strong><?php echo esc_html($a->date); ?></strong></div>
                  <div><span>Saat:</span><strong><?php echo esc_html(substr((string)$a->start, 0, 5) . ' – ' . substr((string)$a->end, 0, 5)); ?></strong></div>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
          <div style="text-align:center;margin-top:30px;">
            <a href="<?php echo esc_url($urls['book_new']); ?>" class="im-btn im-btn-neon">YENİ RANDEVU OLUŞTUR</a>
          </div>
        <?php endif; ?>
      </div>
    </div>
    <?php
    return ob_get_clean();
});