 const SUPABASE_URL = 'https://gitxdglzezfqbzamnnzt.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ArMRJ274K9XdwuUpGFHhmQ_veuSLMAM';
  const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

  const OWNER_UID = 'OWNER01';
  const OWNER_PASS = 'Hindi@2026';

  let currentRole = 'student';
  let currentUser = null;
  let studentLessonsCache = [];
  let studentQuizzesCache = [];
  let customHtmlActivitiesCache = [];
  const CUSTOM_ACT_LOCAL_KEY = 'lhws_custom_html_activities_v1';
  let teacherStudentsCache = [];
  let teacherResultsCache = [];
  let teacherResourcesCache = [];
  let officialResultsCache = [];
  let officialStudentsCache = [];
  let ownerTeachersCache = [];
  let ownerOfficialsCache = [];
  let ownerResultsCache = [];
  let ownerQueriesCache = [];
  let ownerChartInstance = null;
  let teacherChartInstance = null;
  let officialChartInstance = null;

  const DEFAULT_DUO_UNITS = [
    { id: 'u1', title: 'अभिवादन & परिचय', te: 'పలకరింపులు & పరిచయం', isCustom: false },
    { id: 'u2', title: 'वर्ण, ध्वनि & चित्र', te: 'అక్షరాలు, శబ్దాలు & చిత్రాలు', isCustom: false },
    { id: 'u3', title: 'लिंग & वचन', te: 'లింగం & వచనం', isCustom: false },
    { id: 'u4', title: 'काल & क्रिया', te: 'కాలం & క్రియ', isCustom: false },
    { id: 'u5', title: 'संधि & समास', te: 'సంధి & సమాసం', isCustom: false },
    { id: 'u6', title: 'उपसर्ग & प्रत्यय', te: 'ఉపసర్గ & ప్రత్యయం', isCustom: false },
    { id: 'u7', title: 'पर्याय, विलोम & मुहावरे', te: 'పర్యాయ, వ్యతిరేక పదాలు & జాతీయాలు', isCustom: false },
    { id: 'u8', title: 'पाठ्यपुस्तक विशेष (कक्षा 6–10)', te: 'పాఠ్యపుస్తక ప్రశ్నలు (6–10 తరగతులు)', isCustom: false }
  ];

  const DEFAULT_PSCHOOL_CATEGORIES = [
    { id: 'वर्ण', label: 'वर्ण (Letters & Matras)', te: 'అక్షరాలు & గుణింతాలు', badge: 'Letters & Barakhadi', isCustom: false },
    { id: 'ध्वनि', label: 'ध्वनि (Listen & Match)', te: 'వినడం & శబ్ద గుర్తింపు', badge: 'Audio Drill', isCustom: false },
    { id: 'चित्र', label: 'चित्र (Picture & Object Words)', te: 'చిత్రాలు & హిందీ పదాలు', badge: 'Visual Cards', isCustom: false },
    { id: 'शब्द', label: 'शब्द (Vocabulary & Idioms)', te: 'పదజాలం, వ్యతిరేక పదాలు & జాతీయాలు', badge: 'Word Power', isCustom: false },
    { id: 'वाक्य', label: 'वाक्य (Sentence Builder Tiles)', te: 'పదాలను కలిపి వాక్యం నిర్మించండి', badge: 'Word Tiles', isCustom: false },
    { id: 'व्याकरण', label: 'व्याकरण (Grammar Drills)', te: 'లింగం, వచనం, కాలం, సంధి, సమాసం', badge: 'Grammar Lab', isCustom: false }
  ];

  const CUSTOM_GROUPS_LOCAL_KEY = 'lhws_custom_units_cats_v1';
  let customDuoUnitsCache = [];
  let customPschoolCatsCache = [];
// Multi-subject configuration (keeps 'hindi' as default)
window.APP_SUBJECTS = [
  { id: 'telugu', label: 'Telugu', icon: '📖' },
  { id: 'hindi', label: 'Hindi', icon: 'अ' },
  { id: 'english', label: 'English', icon: 'A' },
  { id: 'maths', label: 'Maths', icon: '➕' },
  { id: 'physical_science', label: 'Physical Science', icon: '⚛️' },
  { id: 'bio_science', label: 'Bio Science', icon: '🌿' },
  { id: 'social', label: 'Social', icon: '🌍' },
  { id: 'robotics', label: 'Robotics', icon: '🤖' },
  { id: 'digital_learning_book', label: 'Digital Learning Book', icon: '📘' }
];
