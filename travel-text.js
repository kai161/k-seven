import { languages } from "./locale.js";
const copy = {
  moveDown: "Move down|下移|Bajar|Mover para baixo|Turunkan|تحريك لأسفل|Descendre|Nach unten|下へ|Omlaag|Sposta giù|아래로",
  undo: "Undo removal|撤销移除|Deshacer eliminación|Desfazer remoção|Batalkan penghapusan|تراجع عن الحذف|Annuler la suppression|Entfernen rückgängig machen|削除を取り消す|Verwijderen ongedaan maken|Annulla rimozione|삭제 취소",
  skipped: "Unknown or duplicate stops were skipped. Check the list before saving.|已跳过未知或重复地点，保存前请核对。|Se omitieron lugares desconocidos o repetidos. Revisa la lista antes de guardar.|Locais desconhecidos ou repetidos foram ignorados. Confira antes de salvar.|Tempat tak dikenal atau duplikat dilewati. Periksa sebelum menyimpan.|تم تخطي الأماكن المجهولة أو المكررة. راجع القائمة قبل الحفظ.|Lieux inconnus ou en double ignorés. Vérifiez avant d’enregistrer.|Unbekannte oder doppelte Orte übersprungen. Liste vor dem Speichern prüfen.|不明または重複した地点を除きました。保存前にご確認ください。|Onbekende of dubbele plaatsen overgeslagen. Controleer voor het opslaan.|Luoghi sconosciuti o duplicati ignorati. Controlla prima di salvare.|알 수 없거나 중복된 장소를 제외했습니다. 저장하기 전에 확인하세요.",
  nextTask:
    "Next task|下一项|Siguiente tarea|Próxima tarefa|Tugas berikutnya|المهمة التالية|Tâche suivante|Nächste Aufgabe|次の項目|Volgende taak|Prossima attività|다음 항목",
  people:
    "Travelers|同行人数|Viajeros|Viajantes|Wisatawan|المسافرون|Voyageurs|Reisende|人数|Reizigers|Viaggiatori|여행 인원",
  each: "Per person|每人|Por persona|Por pessoa|Per orang|لكل شخص|Par personne|Pro Person|1人あたり|Per persoon|A persona|1인당",
  shared:
    "Shared costs for the whole trip|全程共同支出（全团只计一次）|Gastos comunes de todo el viaje|Despesas comuns da viagem|Biaya bersama seluruh perjalanan|تكاليف مشتركة للرحلة كاملة|Frais communs du séjour|Gemeinsame Kosten der gesamten Reise|全行程の共通費|Gedeelde kosten hele reis|Spese comuni dell’intero viaggio|여행 전체 공동 비용",
  group:
    "Group total|全团合计|Total del grupo|Total do grupo|Total grup|إجمالي المجموعة|Total du groupe|Gesamtkosten|全員の合計|Groepstotaal|Totale gruppo|전체 합계",
  invalid:
    "Check the highlighted fields.|请检查标出的输入项。|Revisa los campos marcados.|Revise os campos marcados.|Periksa isian yang ditandai.|راجع الحقول المحددة.|Vérifiez les champs signalés.|Markierte Felder prüfen.|入力欄をご確認ください。|Controleer de gemarkeerde velden.|Controlla i campi evidenziati.|표시된 항목을 확인하세요.",
  showStops:
    "Show Chinese names|出示中文地名|Mostrar nombres en chino|Mostrar nomes em chinês|Tampilkan nama Mandarin|عرض الأسماء بالصينية|Afficher les noms en chinois|Chinesische Namen zeigen|中国語の地名を表示|Chinese namen tonen|Mostra nomi in cinese|중국어 지명 보기",
  resume:
    "Continue planning|继续规划|Seguir planificando|Continuar planejando|Lanjutkan rencana|متابعة التخطيط|Reprendre|Weiterplanen|計画を続ける|Verder plannen|Continua a pianificare|계획 계속하기",
  guides:
    "Guides|旅行攻略|Guías|Guias|Panduan|أدلة السفر|Guides|Reiseführer|旅行ガイド|Reisgidsen|Guide|여행 가이드",
  planIntro:
    "Choose a route, set your dates and save a bilingual copy for offline use.|选好路线和出发日期，把每天的安排加入日历，或下载双语清单随身看。|Elige una ruta y las fechas y guarda una copia bilingüe sin conexión.|Escolha o roteiro e as datas e salve uma cópia bilíngue offline.|Pilih rute dan tanggal lalu simpan salinan dwibahasa untuk dibaca luring.|اختر مسارك وتواريخك واحفظ نسخة ثنائية اللغة للاستخدام دون اتصال.|Choisissez un itinéraire et vos dates, puis gardez une copie bilingue hors ligne.|Wähle Route und Reisedatum und speichere eine zweisprachige Kopie für unterwegs.|ルートと出発日を選び、オフラインで使える二言語の旅程を保存できます。|Kies je route en reisdata en bewaar een tweetalige versie voor offline gebruik.|Scegli itinerario e date e salva una copia bilingue da consultare offline.|경로와 날짜를 선택하고 두 언어로 된 일정을 오프라인으로 저장하세요.",

  calendar:
    "Add to calendar|添加到日历|Añadir al calendario|Adicionar ao calendário|Tambahkan ke kalender|أضف إلى التقويم|Ajouter au calendrier|Zum Kalender hinzufügen|カレンダーに追加|In agenda zetten|Aggiungi al calendario|캘린더에 추가",
  cityTrips:
    "City itineraries|城市路线|Itinerarios por ciudad|Roteiros por cidade|Rencana per kota|مسارات المدن|Itinéraires par ville|Städtereisen|都市別の旅程|Stedentrips|Itinerari per città|도시별 일정",

  discover:
    "What would you like to discover?|你想发现怎样的中国？|¿Qué te gustaría descubrir?|O que você quer descobrir?|Apa yang ingin Anda jelajahi?|ماذا تود أن تستكشف؟|Que souhaitez-vous découvrir ?|Was möchtest du entdecken?|どんな中国に出会いたい？|Wat wil je ontdekken?|Cosa vuoi scoprire?|어떤 중국을 만나고 싶나요?",
  wildlife:
    "Wildlife|动物生态|Fauna|Fauna|Satwa|الحياة البرية|Faune|Tierwelt|動物|Dieren|Fauna|동물",
  food: "Food|美食|Comida|Comida|Kuliner|الطعام|Cuisine|Essen|グルメ|Eten|Cucina|음식",
  culture:
    "Culture|文化|Cultura|Cultura|Budaya|الثقافة|Culture|Kultur|文化|Cultuur|Cultura|문화",
  towns:
    "Old towns|古镇古村|Cascos antiguos|Vilas antigas|Kota tua|بلدات قديمة|Vieux bourgs|Altstädte|古い町並み|Oude stadjes|Borghi|고도",
  adventure:
    "Outdoors|户外探险|Aventura|Aventura|Petualangan|مغامرات|Aventure|Abenteuer|アウトドア|Avontuur|Avventura|야외 활동",
  photo:
    "Photography|摄影|Fotografía|Fotografia|Fotografi|التصوير|Photo|Fotografie|写真|Fotografie|Fotografia|사진",
  gems: "Hidden gems|小众秘境|Joyas ocultas|Tesouros ocultos|Permata tersembunyi|كنوز خفية|Pépites|Geheimtipps|穴場|Verborgen parels|Tesori nascosti|숨은 명소",
  beach:
    "Beaches|海岛沙滩|Playas|Praias|Pantai|الشواطئ|Plages|Strände|ビーチ|Stranden|Spiagge|해변",
  iconic:
    "Classics|经典目的地|Clásicos|Clássicos|Klasik|الأشهر|Classiques|Klassiker|定番|Klassiekers|Classici|대표 명소",
  season:
    "This season|当季推荐|De temporada|Nesta estação|Musim ini|هذا الموسم|De saison|Diese Saison|今の季節|Dit seizoen|In stagione|이번 계절",
  clear:
    "Reset|重置|Restablecer|Redefinir|Atur ulang|إعادة ضبط|Réinitialiser|Zurücksetzen|リセット|Herstellen|Ripristina|초기화",
  list: "List|列表|Lista|Lista|Daftar|قائمة|Liste|Liste|一覧|Lijst|Elenco|목록",
  add: "Add to trip|加入行程|Añadir al viaje|Adicionar à viagem|Tambah ke perjalanan|أضف للرحلة|Ajouter au voyage|Zur Reise hinzufügen|旅程に追加|Aan reis toevoegen|Aggiungi al viaggio|일정에 추가",
  next: "Next destination|下一站|Próximo destino|Próximo destino|Tujuan berikutnya|الوجهة التالية|Prochaine étape|Nächstes Ziel|次の目的地|Volgende bestemming|Prossima tappa|다음 목적지",
  essentials:
    "Travel essentials|旅行必备|Guía práctica|Guia prático|Panduan praktis|أساسيات السفر|Guide pratique|Reisetipps|旅の準備|Reisgids|Guida pratica|여행 준비",
  check:
    "Travel checklist|出发准备清单|Lista de viaje|Lista de viagem|Daftar persiapan|قائمة السفر|Liste de voyage|Reisecheckliste|準備リスト|Reischecklist|Lista di viaggio|여행 체크리스트",
  before:
    "Before booking|预订前|Antes de reservar|Antes de reservar|Sebelum memesan|قبل الحجز|Avant de réserver|Vor der Buchung|予約前|Voor het boeken|Prima di prenotare|예약 전",
  departureDate:
    "Departure date|出发日期|Fecha de salida|Data de partida|Tanggal keberangkatan|تاريخ المغادرة|Date de départ|Abreisedatum|出発日|Vertrekdatum|Data di partenza|출발일",
  depart:
    "Before departure|出发前|Antes de salir|Antes de partir|Sebelum berangkat|قبل المغادرة|Avant le départ|Vor der Abreise|出発前|Voor vertrek|Prima di partire|출발 전",
  arrive:
    "On arrival|抵达后|Al llegar|Na chegada|Saat tiba|عند الوصول|À l’arrivée|Bei Ankunft|到着時|Bij aankomst|All’arrivo|도착 후",
  source:
    "Official sources|官方来源|Fuentes oficiales|Fontes oficiais|Sumber resmi|مصادر رسمية|Sources officielles|Offizielle Quellen|公式情報|Officiële bronnen|Fonti ufficiali|공식 출처",
  verify:
    "Check dates, prices and entry rules before booking.|预订前请复核开放时间、费用与入场要求。|Confirma horarios, precios y acceso antes de reservar.|Confira horários, preços e acesso antes de reservar.|Periksa jadwal, harga, dan syarat masuk.|تحقق من المواعيد والأسعار وشروط الدخول قبل الحجز.|Vérifiez horaires, tarifs et accès avant de réserver.|Vor Buchung Zeiten, Preise und Zugang prüfen.|予約前に時間・料金・入場条件をご確認ください。|Controleer tijden, prijzen en toegang voor je boekt.|Verifica orari, prezzi e accesso prima di prenotare.|예약 전 시간과 요금, 입장 조건을 확인하세요.",
  tickets:
    "Tickets & entry|门票与预约|Entradas y acceso|Ingressos e acesso|Tiket dan akses|التذاكر والدخول|Billets et accès|Eintritt & Tickets|入場と予約|Tickets en toegang|Biglietti e accesso|입장권과 예약",
  plan: "Suggested itinerary|推荐游览路线|Itinerario sugerido|Roteiro sugerido|Rencana kunjungan|مسار مقترح|Parcours conseillé|Routenvorschlag|モデルコース|Aanbevolen route|Itinerario consigliato|추천 코스",
  taxi: "Please take me here.|请带我去这里。|Lléveme aquí, por favor.|Por favor, leve-me aqui.|Tolong antar saya ke sini.|خذني إلى هنا من فضلك.|Emmenez-moi ici, s’il vous plaît.|Bitte fahren Sie mich hierhin.|ここまでお願いします。|Breng me hierheen, alstublieft.|Mi porti qui, per favore.|여기로 가 주세요.",
  download:
    "Save offline|离线保存|Guardar sin conexión|Salvar offline|Simpan luring|حفظ دون اتصال|Enregistrer hors ligne|Offline speichern|オフライン保存|Offline opslaan|Salva offline|오프라인 저장",
  country:
    "Passport country or region|护照签发国家或地区|País o región del pasaporte|País ou região do passaporte|Negara atau wilayah paspor|بلد أو منطقة جواز السفر|Pays ou région du passeport|Passland oder Region|旅券の発行国・地域|Paspoortland of regio|Paese o regione del passaporto|여권 발급 국가 또는 지역",
  budget:
    "Daily budget|每日预算|Presupuesto diario|Orçamento diário|Anggaran harian|الميزانية اليومية|Budget journalier|Tagesbudget|1日の予算|Dagbudget|Budget giornaliero|하루 예산",
  days: "Days|天数|Días|Dias|Hari|أيام|Jours|Tage|日数|Dagen|Giorni|일수",
};
export const translate = (lang) => (key) =>
  copy[key].split("|")[languages.indexOf(lang)];
