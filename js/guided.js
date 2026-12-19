(function initEightStepGuidedStudio() {
  const GUIDED_CONCEPTS = [
    {
      id: 'c_matra_i',
      titleHi: 'इ (ि) और ई (ी) की मात्रा',
      titleEn: 'Short "i" (ि) & Long "ee" (ी) Matras',
      learn: {
        en: 'In Hindi, "ि" (Chhoti i) attaches to the LEFT of a consonant with a quick sound (कि = ki). "ी" (Badi ee) attaches to the RIGHT with a longer sound (की = kee).',
        te: 'హిందీలో "ि" (గుడి) హల్లుకు ఎడమవైపు చేరి తక్కువ సమయంలో పలకబడుతుంది (कि = కి). "ी" (గుడి దీర్ఘం) కుడివైపు చేరి దీర్ఘంగా పలకబడుతుంది (की = కీ).',
        formula: 'क + ि = कि (किताब)  |  क + ी = की (कील)'
      },
      listenItems: [
        { hi: 'किताब', tr: 'Kitaab (Book / పుస్తకం)' },
        { hi: 'चिड़िया', tr: 'Chidiya (Bird / పక్షి)' },
        { hi: 'मछली', tr: 'Machhli (Fish / చేప)' },
        { hi: 'हाथी', tr: 'Haathi (Elephant / ఏనుగు)' }
      ],
      understand: [
        { pic: '📖', hi: 'किताब', en: 'Book', te: 'పుస్తకం', sentence: 'यह मेरी हिंदी की किताब है।', sentMeaning: 'This is my Hindi book. / ఇది నా హిందీ పుస్తకం.' },
        { pic: '🐦', hi: 'चिड़िया', en: 'Bird', te: 'పక్షి', sentence: 'पेड़ पर एक छोटी चिड़िया बैठी है।', sentMeaning: 'A small bird is sitting on the tree. / చెట్టుపై ఒక చిన్న పక్షి కూర్చుంది.' },
        { pic: '🐟', hi: 'मछली', en: 'Fish', te: 'చేప', sentence: 'मछली जल में तैरती है।', sentMeaning: 'Fish swims in water. / చేప నీటిలో ఈదుతుంది.' },
        { pic: '🐘', hi: 'हाथी', en: 'Elephant', te: 'ఏనుగు', sentence: 'हाथी एक बड़ा जानवर है।', sentMeaning: 'Elephant is a big animal. / ఏనుగు ఒక పెద్ద జంతువు.' }
      ],
      practise: {
        mcq: { q: 'किस शब्द में छोटी "ि" की मात्रा लगी है?', opts: ['किताब', 'हाथी', 'मछली', 'नदी'], ans: 'किताब' },
        match: [
          { left: 'किताब', right: 'పుస్తకం (Book)' },
          { left: 'मछली', right: 'చేప (Fish)' },
          { left: 'चिड़िया', right: 'పక్షి (Bird)' }
        ],
        missingMatra: { stem: 'क _ ताब (Book)', choices: ['ि', 'ी', 'ु', 'े'], ans: 'ि', full: 'किताब' },
        wordBuild: { hint: 'Build "Fish" (मछली):', tiles: ['ली', 'म', 'छ'], ans: 'मछली' },
        sentenceForm: { hint: 'Form: "मछली जल में तैरती है।"', tiles: ['में', 'मछली', 'है।', 'जल', 'तैरती'], ans: 'मछली जल में तैरती है।' }
      },
      speakSentences: [
        { hi: 'यह मेरी किताब है।', te: 'ఇది నా పుస్తకం.' },
        { hi: 'मछली जल में तैरती है।', te: 'చేప నీటిలో ఈదుతుంది.' }
      ],
      write: {
        typeTarget: 'किताब',
        typeHint: 'Type the Hindi word for "Book" (పుస్తకం):',
        completePrompt: 'पेड़ पर एक छोटी ___ बैठी है। (Bird)',
        completeAns: 'चिड़िया',
        dictationWord: 'मछली'
      },
      test: [
        { q: 'क + ि जोड़ने पर कौन-सा अक्षर बनता है?', opts: ['कि', 'की', 'कु', 'के'], ans: 'कि' },
        { q: '"मछली" का सही अर्थ क्या है?', opts: ['Fish (చేప)', 'Bird (పక్షి)', 'Book (పుస్తకం)', 'Elephant (ఏనుగు)'], ans: 'Fish (చేప)' },
        { q: 'सही वर्तनी (Correct spelling) चुनें:', opts: ['चिड़िया', 'चीड़िया', 'चिड़ीया', 'चड़िया'], ans: 'चिड़िया' },
        { q: '"हाथी" शब्द में कौन-सी मात्रा है?', opts: ['ी (बड़ी ई)', 'ि (छोटी इ)', 'ु (छोटा उ)', 'ो (ओ)'], ans: 'ी (बड़ी ई)' },
        { q: 'वाक्य पूरा करें: मछली ___ में तैरती है।', opts: ['जल', 'आकाश', 'पेड़', 'किताब'], ans: 'जल' }
      ]
    },
    {
      id: 'c_ling_vachan',
      titleHi: 'लिंग और वचन (Gender & Number)',
      titleEn: 'Masculine/Feminine & Singular/Plural',
      learn: {
        en: 'Hindi nouns change ending by Gender (लिंग: लड़का → लड़की) and Number (वचन: लड़का → लड़के, पुस्तक → पुस्तकें).',
        te: 'హిందీలో నామవాచకాలు లింగం (పుంలింగం → స్త్రీలింగం: लड़का → लड़की) మరియు వచనం (ఏకవచనం → బహువచనం: पुस्तक → पुस्तकें) ఆధారంగా మారుతాయి.',
        formula: 'लड़का (Boy) → लड़की (Girl)  |  पुस्तक (Book) → पुस्तकें (Books)'
      },
      listenItems: [
        { hi: 'लड़का पढ़ता है।', tr: 'Ladka padhta hai (The boy reads)' },
        { hi: 'लड़की पढ़ती है।', tr: 'Ladki padhti hai (The girl reads)' },
        { hi: 'मेज़ पर पुस्तकें हैं।', tr: 'Mez par pustakein hain (Books are on the table)' }
      ],
      understand: [
        { pic: '👦', hi: 'लड़का', en: 'Boy (Masculine)', te: 'బాలుడు (పుంలింగం)', sentence: 'लड़का स्कूल जाता है।', sentMeaning: 'The boy goes to school.' },
        { pic: '👧', hi: 'लड़की', en: 'Girl (Feminine)', te: 'బాలిక (స్త్రీలింగం)', sentence: 'लड़की स्कूल जाती है।', sentMeaning: 'The girl goes to school.' },
        { pic: '📚', hi: 'पुस्तकें', en: 'Books (Plural)', te: 'పుస్తకాలు (బహువచనం)', sentence: 'बच्चे पुस्तकें पढ़ते हैं।', sentMeaning: 'Children read books.' }
      ],
      practise: {
        mcq: { q: '"अध्यापक" का स्त्रीलिंग रूप क्या है?', opts: ['अध्यापिका', 'अध्यापकी', 'अध्यापकें', 'अध्यापिकाएँ'], ans: 'अध्यापिका' },
        match: [
          { left: 'लड़का', right: 'लड़की (स्त्रीलिंग)' },
          { left: 'पुस्तक', right: 'पुस्तकें (बहुवचन)' },
          { left: 'नदी', right: 'नदियाँ (बहुवचन)' }
        ],
        missingMatra: { stem: 'लड़क _ (Girl)', choices: ['ी', 'ि', 'ा', 'े'], ans: 'ी', full: 'लड़की' },
        wordBuild: { hint: 'Build plural "Books" (पुस्तकें):', tiles: ['कें', 'पु', 'स्त'], ans: 'पुस्तकें' },
        sentenceForm: { hint: 'Form: "लड़की स्कूल जाती है।"', tiles: ['जाती', 'लड़की', 'है।', 'स्कूल'], ans: 'लड़की स्कूल जाती है।' }
      },
      speakSentences: [
        { hi: 'लड़का स्कूल जाता है।', te: 'బాలుడు పాఠశాలకు వెళ్తాడు.' },
        { hi: 'लड़की स्कूल जाती है।', te: 'బాలిక పాఠశాలకు వెళ్తుంది.' }
      ],
      write: {
        typeTarget: 'लड़की',
        typeHint: 'Type the feminine form of लड़का:',
        completePrompt: 'मेज़ पर तीन ___ रखी हैं। (Books)',
        completeAns: 'पुस्तकें',
        dictationWord: 'अध्यापिका'
      },
      test: [
        { q: '"कवि" का सही स्त्रीलिंग रूप चुनें:', opts: ['कवयित्री', 'कवियत्री', 'कविता', 'कवियों'], ans: 'कवयित्री' },
        { q: '"नदी" का बहुवचन रूप क्या है?', opts: ['नदियाँ', 'नदीयाँ', 'नदिएँ', 'नदियों'], ans: 'नदियाँ' },
        { q: 'सही क्रिया चुनें: लड़की पत्र ___ है।', opts: ['लिखती', 'लिखता', 'लिखते', 'लिखना'], ans: 'लिखती' },
        { q: '"पुस्तक" का बहुवचन है:', opts: ['पुस्तकें', 'पुस्तकियाँ', 'पुस्तकों', 'पुस्तका'], ans: 'पुस्तकें' },
        { q: '"अध्यापक" का स्त्रीलिंग रूप क्या है?', opts: ['अध्यापिका', 'अध्यापकी', 'अध्यापिकाएँ', 'अध्यापकों'], ans: 'अध्यापिका' }
      ]
    },
    {
      id: 'c_kaal',
      titleHi: 'काल (Tense — भूत, वर्तमान, भविष्यत)',
      titleEn: 'Past, Present & Future Tense in Hindi',
      learn: {
        en: 'Hindi verbs show time through endings: Past (भूतकाल: था/थी/थे), Present (वर्तमान काल: है/हैं), and Future (भविष्यत काल: गा/गी/गे).',
        te: 'హిందీలో క్రియ చివర వచ్చే పదాల ద్వారా కాలం తెలుస్తుంది: భూతకాలం (था/थी/थे), వర్తమాన కాలం (है/हैं), భవిష్యత్ కాలం (गा/गी/गे).',
        formula: 'पढ़ता था (Past)  |  पढ़ता है (Present)  |  पढ़ेगा (Future)'
      },
      listenItems: [
        { hi: 'रमेश ने कल पत्र लिखा था।', tr: 'Ramesh wrote a letter yesterday (भूतकाल)' },
        { hi: 'बच्चे मैदान में खेल रहे हैं।', tr: 'Children are playing in the ground (वर्तमान काल)' },
        { hi: 'हम कल हैदराबाद जाएंगे।', tr: 'We will go to Hyderabad tomorrow (भविष्यत काल)' }
      ],
      understand: [
        { pic: '⏪', hi: 'भूतकाल (Past)', en: 'Completed Action', te: 'జరిగిపోయిన కాలం', sentence: 'कल बहुत तेज़ बारिश हुई थी।', sentMeaning: 'It rained heavily yesterday.' },
        { pic: '▶️', hi: 'वर्तमान काल (Present)', en: 'Happening Now', te: 'ప్రస్తుత కాలం', sentence: 'सूरज पूरब से निकलता है।', sentMeaning: 'The sun rises in the east.' },
        { pic: '⏩', hi: 'भविष्यत काल (Future)', en: 'Will Happen', te: 'భవిష్యత్ కాలం', sentence: 'मैं कल नया पाठ सीखूँगा।', sentMeaning: 'I will learn a new lesson tomorrow.' }
      ],
      practise: {
        mcq: { q: '"वह कल गाँव जाएगा।" — यह वाक्य किस काल में है?', opts: ['भविष्यत काल', 'भूतकाल', 'वर्तमान काल', 'अज्ञात काल'], ans: 'भविष्यत काल' },
        match: [
          { left: 'पढ़ता है', right: 'वर्तमान काल (Present)' },
          { left: 'पढ़ा था', right: 'भूतकाल (Past)' },
          { left: 'पढ़ेगा', right: 'भविष्यत काल (Future)' }
        ],
        missingMatra: { stem: 'जाएग _ (Future - masc.)', choices: ['ा', 'ी', 'े', 'ो'], ans: 'ा', full: 'जाएगा' },
        wordBuild: { hint: 'Build "Future" (भविष्य):', tiles: ['ष्य', 'भ', 'वि'], ans: 'भविष्य' },
        sentenceForm: { hint: 'Form: "हम कल हैदराबाद जाएंगे।"', tiles: ['हैदराबाद', 'हम', 'जाएंगे।', 'कल'], ans: 'हम कल हैदराबाद जाएंगे।' }
      },
      speakSentences: [
        { hi: 'बच्चे मैदान में खेल रहे हैं।', te: 'పిల్లలు మైదానంలో ఆడుకుంటున్నారు.' },
        { hi: 'हम कल हैदराबाद जाएंगे।', te: 'మేము రేపు హైదరాబాద్ వెళ్తాము.' }
      ],
      write: {
        typeTarget: 'वर्तमान',
        typeHint: 'Type the Hindi word for "Present" (वर्तमान):',
        completePrompt: 'वह कल गाँव ___। (will go)',
        completeAns: 'जाएगा',
        dictationWord: 'भविष्य'
      },
      test: [
        { q: '"रमेश ने पत्र लिखा।" किस काल का वाक्य है?', opts: ['भूतकाल', 'वर्तमान काल', 'भविष्यत काल', 'कोई नहीं'], ans: 'भूतकाल' },
        { q: 'वर्तमान काल की पहचान किस शब्द से होती है?', opts: ['है / हैं', 'था / थी', 'गा / गी', 'कल'], ans: 'है / हैं' },
        { q: 'भविष्यत काल का वाक्य चुनें:', opts: ['सीता कल गीत गाएगी।', 'सीता गीत गाती है।', 'सीता ने गीत गाया।', 'सीता गीत गा रही थी।'], ans: 'सीता कल गीत गाएगी।' },
        { q: '"सूरज पूरब से निकलता है।" — काल बताएं:', opts: ['वर्तमान काल', 'भूतकाल', 'भविष्यत काल', 'संदिग्ध काल'], ans: 'वर्तमान काल' },
        { q: 'वाक्य पूरा करें: कल हम स्कूल ___ थे।', opts: ['गए', 'जाएंगे', 'जाते', 'जाता'], ans: 'गए' }
      ]
    },
    {
      id: 'c_sangya',
      titleHi: 'संज्ञा और उसके भेद (Nouns — SCERT Class 6–8)',
      titleEn: 'Proper, Common & Abstract Nouns in Hindi',
      learn: {
        en: 'A Noun (संज्ञा) names a person, place, thing, or feeling. Three main types in Telangana SCERT: व्यक्तिवाचक (Proper: हैदराबाद, हिमालय), जातिवाचक (Common: नदी, पुस्तक, छात्र), and भाववाचक (Abstract: ईमानदारी, मिठास, बचपन).',
        te: 'వ్యక్తి, స్థలం, వస్తువు లేదా భావం పేరును తెలిపే పదాన్ని సంజ్ఞ (संज्ञा) అంటారు. ముఖ్యంగా మూడు రకాలు: व्यक्तिवाचक (ప్రత్యేక నామవాచకం: हैदराबाद), जातिवाचक (సాధారణ నామవాచకం: नदी, छात्र), भाववाचक (భావ నామవాచకం: ईमानदारी, मिठास).',
        formula: 'व्यक्तिवाचक: हिमालय  |  जातिवाचक: पर्वत  |  भाववाचक: ऊँचाई'
      },
      listenItems: [
        { hi: 'हैदराबाद तेलंगाना की राजधानी है।', tr: 'Hyderabad is the capital of Telangana (व्यक्तिवाचक संज्ञा)' },
        { hi: 'नदी पर्वत से निकलती है।', tr: 'The river originates from the mountain (जातिवाचक संज्ञा)' },
        { hi: 'ईमानदारी सबसे अच्छा गुण है।', tr: 'Honesty is the best virtue (भाववाचक संज्ञा)' },
        { hi: 'आम में बहुत मिठास है।', tr: 'There is a lot of sweetness in the mango (भाववाचक संज्ञा)' }
      ],
      understand: [
        { pic: '🏔️', hi: 'हिमालय (व्यक्तिवाचक)', en: 'Proper Noun (Specific Name)', te: 'ప్రత్యేక నామవాచకం', sentence: 'हिमालय भारत के उत्तर में है।', sentMeaning: 'Himalaya is in the north of India.' },
        { pic: '🏫', hi: 'विद्यालय (जातिवाचक)', en: 'Common Noun (General Class)', te: 'సాధారణ నామవాచకం', sentence: 'सभी छात्र विद्यालय जाते हैं।', sentMeaning: 'All students go to school.' },
        { pic: '💛', hi: 'ईमानदारी (भाववाचक)', en: 'Abstract Noun (Quality / Feeling)', te: 'భావ నామవాచకం', sentence: 'हमें हमेशा ईमानदारी से काम करना चाहिए।', sentMeaning: 'We should always work with honesty.' }
      ],
      practise: {
        mcq: { q: '"ईमानदारी" किस प्रकार की संज्ञा है?', opts: ['भाववाचक संज्ञा', 'व्यक्तिवाचक संज्ञा', 'जातिवाचक संज्ञा', 'सर्वनाम'], ans: 'भाववाचक संज्ञा' },
        match: [
          { left: 'हिमालय', right: 'व्यक्तिवाचक संज्ञा' },
          { left: 'नदी', right: 'जातिवाचक संज्ञा' },
          { left: 'मिठास', right: 'भाववाचक संज्ञा' }
        ],
        missingMatra: { stem: 'ईमानदार _ (Honesty)', choices: ['ी', 'ि', 'ा', 'े'], ans: 'ी', full: 'ईमानदारी' },
        wordBuild: { hint: 'Build "Sweetness" (मिठास):', tiles: ['स', 'मि', 'ठा'], ans: 'मिठास' },
        sentenceForm: { hint: 'Form: "ईमानदारी सबसे अच्छा गुण है।"', tiles: ['अच्छा', 'ईमानदारी', 'है।', 'सबसे', 'गुण'], ans: 'ईमानदारी सबसे अच्छा गुण है।' }
      },
      speakSentences: [
        { hi: 'हैदराबाद तेलंगाना की राजधानी है।', te: 'హైదరాబాద్ తెలంగాణ రాజధాని.' },
        { hi: 'ईमानदारी सबसे अच्छा गुण है।', te: 'నిజాయితీ అత్యుత్తమ గుణం.' }
      ],
      write: {
        typeTarget: 'ईमानदारी',
        typeHint: 'Type the abstract noun for "Honesty" (ईमानदारी):',
        completePrompt: 'भारत के उत्तर में ___ पर्वत है। (Himalaya)',
        completeAns: 'हिमालय',
        dictationWord: 'मिठास'
      },
      test: [
        { q: 'किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को क्या कहते हैं?', opts: ['संज्ञा', 'सर्वनाम', 'विशेषण', 'क्रिया'], ans: 'संज्ञा' },
        { q: '"हैदराबाद" किस संज्ञा का उदाहरण है?', opts: ['व्यक्तिवाचक संज्ञा', 'जातिवाचक संज्ञा', 'भाववाचक संज्ञा', 'क्रियाविशेषण'], ans: 'व्यक्तिवाचक संज्ञा' },
        { q: 'इनमें से भाववाचक संज्ञा चुनें:', opts: ['बचपन', 'पुस्तक', 'राम', 'शहर'], ans: 'बचपन' },
        { q: '"नदी" शब्द किस संज्ञा के अंतर्गत आता है?', opts: ['जातिवाचक संज्ञा', 'व्यक्तिवाचक संज्ञा', 'भाववाचक संज्ञा', 'विशेषण'], ans: 'जातिवाचक संज्ञा' },
        { q: '"मीठा" शब्द से बनने वाली भाववाचक संज्ञा क्या है?', opts: ['मिठास', 'मीठी', 'मिठाई', 'मीठे'], ans: 'मिठास' }
      ]
    },
    {
      id: 'c_sarvanam',
      titleHi: 'सर्वनाम (Pronouns — SCERT Class 6–9)',
      titleEn: 'Words Used in Place of Nouns',
      learn: {
        en: 'Pronouns (सर्वनाम) replace nouns to avoid repetition: मैं (I), हम (We), तुम / आप (You), वह / वे (He/She/They), यह / ये (This/These), कौन (Who), क्या (What).',
        te: 'నామవాచకానికి బదులుగా ఉపయోగించే పదాన్ని సర్వనామం (सर्वनाम) అంటారు: मैं (నేను), हम (మేము), तुम/आप (నీవు/మీరు), वह/वे (అతడు/ఆమె/వారు), कौन (ఎవరు).',
        formula: 'रवि पढ़ता है → वह पढ़ता है  |  तुम + को = तुम्हें'
      },
      listenItems: [
        { hi: 'मैं रोज़ हिंदी पढ़ता हूँ।', tr: 'Main roz Hindi padhta hoon (I read Hindi daily)' },
        { hi: 'आप कहाँ जा रहे हैं?', tr: 'Aap kahaan ja rahe hain? (Where are you going?)' },
        { hi: 'वे हमारे अध्यापक हैं।', tr: 'Ve hamaare adhyaapak hain (He/They are our teacher)' },
        { hi: 'दरवाज़े पर कौन खड़ा है?', tr: 'Darvaaze par kaun khada hai? (Who is standing at the door?)' }
      ],
      understand: [
        { pic: '🙋', hi: 'मैं / हम (उत्तम पुरुष)', en: 'First Person (I / We)', te: 'నేను / మేము', sentence: 'हम सब मिलकर देश की सेवा करेंगे।', sentMeaning: 'We will all serve the nation together.' },
        { pic: '🤝', hi: 'आप / तुम (मध्यम पुरुष)', en: 'Second Person (You)', te: 'మీరు / నీవు', sentence: 'आपका स्वागत है।', sentMeaning: 'You are welcome.' },
        { pic: '❓', hi: 'कौन / क्या (प्रश्नवाचक)', en: 'Interrogative Pronoun (Who / What)', te: 'ఎవరు / ఏమిటి', sentence: 'तुम्हारे हाथ में क्या है?', sentMeaning: 'What is in your hand?' }
      ],
      practise: {
        mcq: { q: 'संज्ञा के स्थान पर प्रयोग होने वाले शब्द क्या कहलाते हैं?', opts: ['सर्वनाम', 'विशेषण', 'क्रिया', 'अव्यय'], ans: 'सर्वनाम' },
        match: [
          { left: 'मैं / हम', right: 'उत्तम पुरुष (First Person)' },
          { left: 'तुम / आप', right: 'मध्यम पुरुष (Second Person)' },
          { left: 'कौन / क्या', right: 'प्रश्नवाचक सर्वनाम' }
        ],
        missingMatra: { stem: 'त _ म्हारा (Your)', choices: ['ु', 'ू', 'ि', 'े'], ans: 'ु', full: 'तुम्हारा' },
        wordBuild: { hint: 'Build "Respectful You" (आपका):', tiles: ['का', 'आ', 'प'], ans: 'आपका' },
        sentenceForm: { hint: 'Form: "आप कहाँ जा रहे हैं?"', tiles: ['रहे', 'आप', 'हैं?', 'कहाँ', 'जा'], ans: 'आप कहाँ जा रहे हैं?' }
      },
      speakSentences: [
        { hi: 'हम सब मिलकर हिंदी सीखते हैं।', te: 'మనమందరం కలిసి హిందీ నేర్చుకుంటాము.' },
        { hi: 'आपका विद्यालय में स्वागत है।', te: 'పాఠశాలకు మీకు స్వాగతం.' }
      ],
      write: {
        typeTarget: 'सर्वनाम',
        typeHint: 'Type the Hindi term for "Pronoun" (सर्वनाम):',
        completePrompt: 'दरवाज़े पर ___ खड़ा है? (Who)',
        completeAns: 'कौन',
        dictationWord: 'तुम्हारा'
      },
      test: [
        { q: '"वह स्कूल जाता है।" वाक्य में सर्वनाम शब्द कौन-सा है?', opts: ['वह', 'स्कूल', 'जाता', 'है'], ans: 'वह' },
        { q: 'बड़ों के प्रति आदर प्रकट करने के लिए किस सर्वनाम का प्रयोग होता है?', opts: ['आप', 'तू', 'वह', 'यह'], ans: 'आप' },
        { q: '"दरवाज़े पर कौन है?" में "कौन" किस प्रकार का सर्वनाम है?', opts: ['प्रश्नवाचक सर्वनाम', 'निजवाचक सर्वनाम', 'संबंधवाचक सर्वनाम', 'निश्चयवाचक सर्वनाम'], ans: 'प्रश्नवाचक सर्वनाम' },
        { q: 'इनमें से उत्तम पुरुष सर्वनाम चुनें:', opts: ['मैं', 'तुम', 'वे', 'कोई'], ans: 'मैं' },
        { q: 'रिक्त स्थान भरें: ___ अपना काम स्वयं करता हूँ।', opts: ['मैं', 'तुम', 'वे', 'आप'], ans: 'मैं' }
      ]
    },
    {
      id: 'c_visheshan',
      titleHi: 'विशेषण (Adjectives — SCERT Class 6–9)',
      titleEn: 'Describing Words in Hindi',
      learn: {
        en: 'An Adjective (विशेषण) describes a noun or pronoun (विशेष्य). Common types: गुणवाचक (Quality: सुंदर, मीठा), संख्यावाचक (Number: चार, पहला), परिमाणवाचक (Quantity: दो लीटर, थोड़ा).',
        te: 'నామవాచకం లేదా సర్వనామం యొక్క గుణం, సంఖ్య లేదా పరిమాణాన్ని తెలిపే పదాన్ని విశేషణం (विशेषण) అంటారు: सुंदर फूल (అందమైన పువ్వు), मीठा आम (తియ్యని మామిడి), चार किताबें (నాలుగు పుస్తకాలు).',
        formula: 'सुंदर (विशेषण) + फूल (विशेष्य) = सुंदर फूल'
      },
      listenItems: [
        { hi: 'बगीचे में सुंदर फूल खिले हैं।', tr: 'Beautiful flowers have bloomed in the garden' },
        { hi: 'यह आम बहुत मीठा है।', tr: 'This mango is very sweet' },
        { hi: 'मेज़ पर चार पुस्तकें रखी हैं।', tr: 'Four books are kept on the table' },
        { hi: 'हमें ताज़ा फल खाना चाहिए।', tr: 'We should eat fresh fruit' }
      ],
      understand: [
        { pic: '🌺', hi: 'सुंदर (गुणवाचक)', en: 'Beautiful (Quality Adjective)', te: 'అందమైన (గుణ విశేషణం)', sentence: 'मोर एक सुंदर पक्षी है।', sentMeaning: 'Peacock is a beautiful bird.' },
        { pic: '🥭', hi: 'मीठा (गुणवाचक)', en: 'Sweet (Taste / Quality)', te: 'తియ్యని', sentence: 'पका हुआ आम मीठा होता है।', sentMeaning: 'A ripe mango is sweet.' },
        { pic: '4️⃣', hi: 'चार (संख्यावाचक)', en: 'Four (Numeral Adjective)', te: 'నాలుగు (సంఖ్యా విశేషణం)', sentence: 'कक्षा में चार खिड़कियाँ हैं।', sentMeaning: 'There are four windows in the classroom.' }
      ],
      practise: {
        mcq: { q: '"नीला आकाश" में विशेषण शब्द कौन-सा है?', opts: ['नीला', 'आकाश', 'दोनों', 'कोई नहीं'], ans: 'नीला' },
        match: [
          { left: 'मीठा आम', right: 'गुणवाचक विशेषण' },
          { left: 'पाँच छात्र', right: 'संख्यावाचक विशेषण' },
          { left: 'दो किलो चावल', right: 'परिमाणवाचक विशेषण' }
        ],
        missingMatra: { stem: 'म _ ठा (Sweet)', choices: ['ी', 'ि', 'ा', 'े'], ans: 'ी', full: 'मीठा' },
        wordBuild: { hint: 'Build "Beautiful" (सुंदर):', tiles: ['र', 'सुं', 'द'], ans: 'सुंदर' },
        sentenceForm: { hint: 'Form: "मोर एक सुंदर पक्षी है।"', tiles: ['सुंदर', 'मोर', 'है।', 'एक', 'पक्षी'], ans: 'मोर एक सुंदर पक्षी है।' }
      },
      speakSentences: [
        { hi: 'मोर एक सुंदर पक्षी है।', te: 'నెమలి ఒక అందమైన పక్షి.' },
        { hi: 'बगीचे में रंग-बिरंगे फूल हैं।', te: 'తోటలో రంగురంగుల పూలు ఉన్నాయి.' }
      ],
      write: {
        typeTarget: 'सुंदर',
        typeHint: 'Type the Hindi adjective for "Beautiful" (सुंदर):',
        completePrompt: 'पका हुआ आम बहुत ___ होता है। (Sweet)',
        completeAns: 'मीठा',
        dictationWord: 'विशेषण'
      },
      test: [
        { q: 'संज्ञा या सर्वनाम की विशेषता बताने वाले शब्द क्या कहलाते हैं?', opts: ['विशेषण', 'क्रिया', 'कारक', 'उपसर्ग'], ans: 'विशेषण' },
        { q: '"वीर सैनिक" में "वीर" किस प्रकार का विशेषण है?', opts: ['गुणवाचक विशेषण', 'संख्यावाचक विशेषण', 'परिमाणवाचक विशेषण', 'सार्वनामिक विशेषण'], ans: 'गुणवाचक विशेषण' },
        { q: '"दो मीटर कपड़ा" में कौन-सा विशेषण है?', opts: ['परिमाणवाचक विशेषण', 'संख्यावाचक विशेषण', 'गुणवाचक विशेषण', 'व्यक्तिवाचक'], ans: 'परिमाणवाचक विशेषण' },
        { q: '"काला घोड़ा दौड़ रहा है।" वाक्य में विशेष्य क्या है?', opts: ['घोड़ा', 'काला', 'दौड़', 'रहा'], ans: 'घोड़ा' },
        { q: '"भारत" से बनने वाला विशेषण शब्द चुनें:', opts: ['भारतीय', 'भारतता', 'भारती', 'भारतो'], ans: 'भारतीय' }
      ]
    },
    {
      id: 'c_sandhi',
      titleHi: 'संधि और संधि-विच्छेद (Sandhi — SCERT Class 8–10)',
      titleEn: 'Vowel Sandhi Rules (दीर्घ, गुण, वृद्धि, यण)',
      learn: {
        en: 'Sandhi (संधि) is the joining of two neighboring sounds: दीर्घ संधि (अ/आ + अ/आ = आ: विद्या + आलय = विद्यालय), गुण संधि (अ/आ + इ = ए: देव + इंद्र = देवेंद्र; अ/आ + उ = ओ: सूर्य + उदय = सूर्योदय), यण संधि (सु + आगत = स्वागत).',
        te: 'రెండు సమీప అక్షరాల కలయికను సంధి (संधि) అంటారు: दीर्घ संधि (विद्या + आलय = विद्यालय), गुण संधि (सूर्य + उदय = सूर्योदय, महा + ईश = महेश), यण संधि (सु + आगत = स्वागत).',
        formula: 'विद्या + आलय = विद्यालय  |  सूर्य + उदय = सूर्योदय  |  सु + आगत = स्वागत'
      },
      listenItems: [
        { hi: 'विद्यालय — विद्या जमा आलय', tr: 'Vidyaalaya = Vidya + Aalaya (दीर्घ संधि)' },
        { hi: 'सूर्योदय — सूर्य जमा उदय', tr: 'Suryodaya = Surya + Udaya (गुण संधि)' },
        { hi: 'स्वागत — सु जमा आगत', tr: 'Svaagat = Su + Aagat (यण संधि)' },
        { hi: 'हिमालय — हिम जमा आलय', tr: 'Himaalaya = Him + Aalaya (दीर्घ संधि)' }
      ],
      understand: [
        { pic: '🏫', hi: 'विद्यालय (दीर्घ संधि)', en: 'विद्या + आलय (आ + आ = आ)', te: 'దీర్ఘ సంధి ఉదాహరణ', sentence: 'हमारा विद्यालय बहुत प्रसिद्ध है।', sentMeaning: 'Our school is very famous.' },
        { pic: '🌅', hi: 'सूर्योदय (गुण संधि)', en: 'सूर्य + उदय (अ + उ = ओ)', te: 'గుణ సంధి ఉదాహరణ', sentence: 'सूर्योदय के समय आकाश लाल दिखता है।', sentMeaning: 'At sunrise the sky looks red.' },
        { pic: '🙏', hi: 'स्वागत (यण संधि)', en: 'सु + आगत (उ + आ = वा)', te: 'యణాదేశ సంధి ఉదాహరణ', sentence: 'अतिथियों का हार्दिक स्वागत है।', sentMeaning: 'Hearty welcome to the guests.' }
      ],
      practise: {
        mcq: { q: '"सूर्योदय" का सही संधि-विच्छेद चुनें:', opts: ['सूर्य + उदय', 'सूर्यो + दय', 'सूर्य + ओदय', 'सूर + उदय'], ans: 'सूर्य + उदय' },
        match: [
          { left: 'विद्या + आलय', right: 'विद्यालय (दीर्घ संधि)' },
          { left: 'सूर्य + उदय', right: 'सूर्योदय (गुण संधि)' },
          { left: 'सु + आगत', right: 'स्वागत (यण संधि)' }
        ],
        missingMatra: { stem: 'सूर्य _ दय (Sunrise)', choices: ['ो', 'ौ', 'ा', 'े'], ans: 'ो', full: 'सूर्योदय' },
        wordBuild: { hint: 'Build "School" (विद्यालय):', tiles: ['ल', 'वि', 'द्या', 'य'], ans: 'विद्यालय' },
        sentenceForm: { hint: 'Form: "अतिथियों का हार्दिक स्वागत है।"', tiles: ['हार्दिक', 'अतिथियों', 'स्वागत', 'का', 'है।'], ans: 'अतिथियों का हार्दिक स्वागत है।' }
      },
      speakSentences: [
        { hi: 'सूर्योदय से पहले उठना स्वास्थ्य के लिए अच्छा है।', te: 'సూర్యోదయానికి ముందు నిద్రలేవడం ఆరోగ్యానికి మంచిది.' },
        { hi: 'विद्यालय ज्ञान का मंदिर है।', te: 'పాఠశాల జ్ఞాన మందిరం.' }
      ],
      write: {
        typeTarget: 'विद्यालय',
        typeHint: 'Type the joined Sandhi word for विद्या + आलय:',
        completePrompt: 'सु + आगत = ___ (Welcome)',
        completeAns: 'स्वागत',
        dictationWord: 'सूर्योदय'
      },
      test: [
        { q: '"हिमालय" में कौन-सी संधि है?', opts: ['दीर्घ संधि', 'गुण संधि', 'वृद्धि संधि', 'यण संधि'], ans: 'दीर्घ संधि' },
        { q: '"महा + ईश" की संधि क्या होगी?', opts: ['महेश', 'महीश', 'महोश', 'महाश'], ans: 'महेश' },
        { q: '"स्वागत" का सही संधि-विच्छेद है:', opts: ['सु + आगत', 'स्व + आगत', 'सु + गत', 'स + आगत'], ans: 'सु + आगत' },
        { q: '"सदा + एव" के मेल से कौन-सा शब्द बनता है?', opts: ['सदैव', 'सदेव', 'सदाव', 'सदिव'], ans: 'सदैव' },
        { q: 'दो वर्णों के मेल से होने वाले विकार को क्या कहते हैं?', opts: ['संधि', 'समास', 'उपसर्ग', 'प्रत्यय'], ans: 'संधि' }
      ]
    },
    {
      id: 'c_muhavare',
      titleHi: 'प्रसिद्ध मुहावरे (Hindi Idioms — SCERT Class 7–10)',
      titleEn: 'Essential Hindi Idioms with Telugu & Sentence Usage',
      learn: {
        en: 'Idioms (मुहावरे) carry a special figurative meaning beyond literal words. Mastering SCERT idioms improves comprehension, essay writing, and board exam scores.',
        te: 'సాధారణ అర్థం కంటే విశేషమైన భావాన్ని ఇచ్చే పదబంధాలను జాతీయాలు (मुहावरे) అంటారు. పరీక్షలలో వీటి అర్థం మరియు వాక్య ప్రయోగం చాలా ముఖ్యం.',
        formula: 'आँखों का तारा = बहुत प्यारा  |  नौ दो ग्यारह होना = भाग जाना'
      },
      listenItems: [
        { hi: 'आँखों का तारा — बहुत प्यारा होना', tr: 'Apple of one’s eye / చాలా ఇష్టమైన వ్యక్తి' },
        { hi: 'नौ दो ग्यारह होना — भाग जाना', tr: 'To run away / పారిపోవడం' },
        { hi: 'कमर कसना — तैयार होना', tr: 'To get ready / సిద్ధమవ్వడం' },
        { hi: 'ईद का चाँद होना — बहुत दिनों बाद दिखाई देना', tr: 'Seen after a long time / చాలా రోజుల తర్వాత కనిపించడం' }
      ],
      understand: [
        { pic: '⭐', hi: 'आँखों का तारा', en: 'Very Dear (बहुत प्यारा)', te: 'కంటిపాప / చాలా ప్రియమైనవాడు', sentence: 'राजू अपने माता-पिता की आँखों का तारा है।', sentMeaning: 'Raju is the apple of his parents’ eyes.' },
        { pic: '🏃', hi: 'नौ दो ग्यारह होना', en: 'To Run Away (भाग जाना)', te: 'పారిపోవడం', sentence: 'पुलिस को देखते ही चोर नौ दो ग्यारह हो गया।', sentMeaning: 'Seeing the police, the thief ran away.' },
        { pic: '💪', hi: 'कमर कसना', en: 'To Prepare Firmly (तैयार होना)', te: 'నడుం బిగించడం / సిద్ధపడటం', sentence: 'छात्रों ने परीक्षा के लिए कमर कस ली है।', sentMeaning: 'Students have geared up for the exams.' }
      ],
      practise: {
        mcq: { q: '"कमर कसना" मुहावरे का सही अर्थ क्या है?', opts: ['तैयार होना', 'सो जाना', 'भाग जाना', 'हार मान लेना'], ans: 'तैयार होना' },
        match: [
          { left: 'आँखों का तारा', right: 'बहुत प्यारा होना' },
          { left: 'नौ दो ग्यारह होना', right: 'भाग जाना' },
          { left: 'ईद का चाँद होना', right: 'बहुत दिनों बाद दिखना' }
        ],
        missingMatra: { stem: 'आँख _ का तारा (Apple of eye)', choices: ['ों', 'ो', 'ा', 'ी'], ans: 'ों', full: 'आँखों का तारा' },
        wordBuild: { hint: 'Build "Star" (तारा):', tiles: ['रा', 'ता'], ans: 'तारा' },
        sentenceForm: { hint: 'Form: "चोर नौ दो ग्यारह हो गया।"', tiles: ['नौ दो ग्यारह', 'चोर', 'हो गया।'], ans: 'चोर नौ दो ग्यारह हो गया।' }
      },
      speakSentences: [
        { hi: 'हर बच्चा अपने माता-पिता की आँखों का तारा होता है।', te: 'ప్రతి బిడ్డ తల్లిదండ్రులకు కంటిపాప లాంటివాడు.' },
        { hi: 'हमने वार्षिक परीक्षा के लिए कमर कस ली है।', te: 'మేము వార్షిక పరీక్షల కోసం సిద్ధమయ్యాము.' }
      ],
      write: {
        typeTarget: 'तारा',
        typeHint: 'Complete the idiom: आँखों का ___ (Star):',
        completePrompt: 'पुलिस को देखकर चोर ___ हो गया। (ran away)',
        completeAns: 'नौ दो ग्यारह',
        dictationWord: 'मुहावरा'
      },
      test: [
        { q: '"आँखों का तारा" मुहावरे का अर्थ है:', opts: ['बहुत प्यारा होना', 'बहुत गुस्सा होना', 'तेज़ भागना', 'नींद आना'], ans: 'बहुत प्यारा होना' },
        { q: '"नौ दो ग्यारह होना" का अर्थ चुनें:', opts: ['भाग जाना', 'गिनती सीखना', 'एक साथ रहना', 'बैठ जाना'], ans: 'भाग जाना' },
        { q: '"ईद का चाँद होना" मुहावरा किसके लिए प्रयोग होता है?', opts: ['बहुत दिनों बाद दिखने वाले के लिए', 'रोज़ मिलने वाले के लिए', 'रात में जागने वाले के लिए', 'नाराज़ होने वाले के लिए'], ans: 'बहुत दिनों बाद दिखने वाले के लिए' },
        { q: '"कमर कसना" का सही अर्थ है:', opts: ['पूरी तरह तैयार होना', 'आराम करना', 'डर जाना', 'घूमने जाना'], ans: 'पूरी तरह तैयार होना' },
        { q: 'वाक्य पूरा करें: बुढ़ापे में बेटा ही माता-पिता की ___ होता है।', opts: ['अंधे की लाठी', 'नौ दो ग्यारह', 'ईद का चाँद', 'हवा से बातें'], ans: 'अंधे की लाठी' }
      ]
    }
  ];

  const STEPS_META = [
    { num: 1, hi: 'सीखें', en: 'Learn' },
    { num: 2, hi: 'सुनें', en: 'Listen' },
    { num: 3, hi: 'समझें', en: 'Understand' },
    { num: 4, hi: 'अभ्यास करें', en: 'Practise' },
    { num: 5, hi: 'बोलें', en: 'Speak' },
    { num: 6, hi: 'लिखें', en: 'Write' },
    { num: 7, hi: 'जाँचें', en: 'Test' },
    { num: 8, hi: 'दोहराएँ', en: 'Revise' }
  ];

  const BUILTIN_GUIDED_COUNT = GUIDED_CONCEPTS.length;
  const OWNER_GEMINI_LOCAL_KEY = 'lhws_owner_gemini_key_v1';

  let s8State = {
    conceptIdx: Math.floor(Date.now() / 86400000) % GUIDED_CONCEPTS.length,
    step: 1,
    completedSteps: {},
    matchLeft: null,
    matchedPairs: {},
    wbTiles: [],
    sfTiles: [],
    activeWriteInputId: 's8TypeInp',
    testAns: {},
    testSubmitted: false,
    reviseIdx: 0,
    reviseFlipped: false
  };

  function safeEsc(str) {
    if (typeof esc === 'function') return esc(str);
    return String(str ?? '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function getMistakesStorageKey() {
    const uid = (typeof currentUser !== 'undefined' && currentUser && currentUser.student_uid)
      ? currentUser.student_uid
      : 'guest';
    return 'lhws_mistakes_' + uid;
  }

  function mountEightStepContainer() {
    const stuView = document.getElementById('studentView');
    const progDiv = document.getElementById('stu-progress');
    if (!stuView || !progDiv || document.getElementById('stu-8step')) return;

    const panel = document.createElement('div');
    panel.id = 'stu-8step';
    panel.className = 'hidden';
    panel.innerHTML = '<div class="card" id="stu8StepRoot"></div>';
    stuView.insertBefore(panel, progDiv);

    const origSwitch = window.switchStuTab;
    window.switchStuTab = function(tabId, btn) {
      const el8 = document.getElementById('stu-8step');
      if (el8) el8.classList.add('hidden');
      if (typeof origSwitch === 'function') origSwitch(tabId, btn);
      if (tabId === 'stu-8step') {
        if (el8) el8.classList.remove('hidden');
        renderEightStepStudio();
      }
    };
  }

  function markStepDone(stepNum) {
    const c = GUIDED_CONCEPTS[s8State.conceptIdx];
    if (c) s8State.completedSteps[`${c.id}_${stepNum}`] = true;
  }

  window.s8SelectConcept = function(idx) {
    s8State.conceptIdx = Number(idx) || 0;
    s8State.step = 1;
    s8State.matchLeft = null;
    s8State.matchedPairs = {};
    s8State.wbTiles = [];
    s8State.sfTiles = [];
    s8State.testAns = {};
    s8State.testSubmitted = false;
    renderEightStepStudio();
  };

  window.s8GoStep = function(stepNum) {
    s8State.step = stepNum;
    renderEightStepStudio();
  };
window.s8FlipReviseCard = function() {
    s8State.reviseFlipped = !s8State.reviseFlipped;
    renderEightStepStudio();
  };

  window.s8NextReviseCard = function() {
    const total = GUIDED_CONCEPTS.reduce((sum, gc) => sum + (Array.isArray(gc.understand) ? gc.understand.length : 0), 0);
    if (!total) return;
    s8State.reviseIdx = (s8State.reviseIdx + 1) % total;
    s8State.reviseFlipped = false;
    renderEightStepStudio();
  };
  window.s8SetActiveInput = function(id) {
    s8State.activeWriteInputId = id;
  };
window.updateStudentProgressBar = function(stepNum) {
  const fill = document.getElementById('stuProgFill');
  const pctEl = document.getElementById('stuProgPct');
  const labelEl = document.getElementById('stuProgLabel');
  if (!fill || !pctEl) return;

  let pct = 0;
  try {
    if (typeof loadStuProgressState === 'function') {
      const st = loadStuProgressState() || {};
      const xp = Number(st.xp || 0);
      pct = Math.max(0, Math.min(100, xp % 100 === 0 && xp > 0 ? 100 : xp % 100));
    }
  } catch (e) {}

  if (typeof stepNum === 'number') {
    pct = Math.round((stepNum / 8) * 100);
    if (labelEl) labelEl.textContent = `8-Step Loop (${stepNum}/8)`;
  } else if (labelEl) {
    labelEl.textContent = 'प्रगति / Progress';
  }

  fill.style.width = pct + '%';
  pctEl.textContent = pct + '%';
};
  window.s8NextStep = function() {
    markStepDone(s8State.step);
    if (typeof loadStuProgressState === 'function' && typeof saveStuProgressState === 'function') {
      const st = loadStuProgressState();
      st.xp = (st.xp || 0) + 10;
      saveStuProgressState(st);
    }
    if (typeof showXpFloat === 'function') showXpFloat('+10 XP ✨');
    if (s8State.step < 8) {
      s8State.step++;
      renderEightStepStudio();
    } else {
      if (typeof triggerCelebrationConfetti === 'function') triggerCelebrationConfetti();
      if (typeof showToast === 'function') showToast('🎉 All 8 Steps Completed! +10 XP');
    }
  };

  function renderDevanagariPad(targetInputId) {
    const keys = [
      'अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः',
      'क','ख','ग','घ','च','छ','ज','झ','ञ', 'ट','ठ','ड','ढ','ण','ड़','ढ़','त','द','ध',
      'न','प','फ','ब','भ','म','य','र','ल','व','श','ष',
      'स','ह','क्ष','त्र','ज्ञ','श्र', 'ा','ि','ी','ु','ू','ृ','े','ै','ो',
      'ौ','ं','ॅः', '्','।'
    ];
    return `
      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:8px; margin:8px 0;">
        <div style="font-size:0.75rem; color:#475569; margin-bottom:4px; font-weight:600;">⌨️ Hindi Keypad (Tap letters/matras to type):</div>
        <div>
          ${keys.map(k => `<button type="button" class="dev-key" data-inp="${safeEsc(targetInputId)}" data-key="${safeEsc(k)}" onclick="s8InsertKey(this.dataset.inp, this.dataset.key)">${safeEsc(k)}</button>`).join('')}
          <button type="button" class="dev-key" style="background:#fee2e2;" data-inp="${safeEsc(targetInputId)}" onclick="s8Backspace(this.dataset.inp)">⌫</button>
        </div>
      </div>
    `;
  }

  window.s8InsertKey = function(inpId, ch) {
    const el = document.getElementById(inpId);
    if (!el) return;
    s8State.activeWriteInputId = inpId;
    const start = typeof el.selectionStart === 'number' ? el.selectionStart : el.value.length;
    const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : el.value.length;
    el.value = el.value.slice(0, start) + ch + el.value.slice(end);
    const nextPos = start + ch.length;
    el.focus();
    if (typeof el.setSelectionRange === 'function') el.setSelectionRange(nextPos, nextPos);
  };

  window.s8Backspace = function(inpId) {
    const el = document.getElementById(inpId);
    if (!el) return;
    s8State.activeWriteInputId = inpId;
    const chars = Array.from(el.value);
    chars.pop();
    el.value = chars.join('');
    el.focus();
  };

  window.s8AddTile = function(type, tileIdx) {
    const c = GUIDED_CONCEPTS[s8State.conceptIdx];
    if (!c) return;
    if (type === 'wb') {
      const tile = c.practise.wordBuild.tiles[tileIdx];
      if (tile !== undefined) s8State.wbTiles.push(tile);
    } else {
      const tile = c.practise.sentenceForm.tiles[tileIdx];
      if (tile !== undefined) s8State.sfTiles.push(tile);
    }
    renderEightStepStudio();
  };

  window.renderEightStepStudio = function() {
    const root = document.getElementById('stu8StepRoot');
    if (!root) return;
    const c = GUIDED_CONCEPTS[s8State.conceptIdx] || GUIDED_CONCEPTS[0];
    const step = s8State.step;

    const headerHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div>
          <span class="badge badge-blue">🧭 8-Step Guided Mastery Loop</span>
          <h3 class="hindi" style="margin-top:4px;">${safeEsc(c.titleHi)} <span style="font-size:0.88rem; color:var(--muted); font-weight:500;">(${safeEsc(c.titleEn)})</span></h3>
        </div>
        <select onchange="s8SelectConcept(this.value)" style="margin:0; width:auto; font-weight:600;">
          ${GUIDED_CONCEPTS.map((item, i) => `<option value="${i}" ${i === s8State.conceptIdx ? 'selected' : ''}>Concept ${i + 1}: ${safeEsc(item.titleHi)}</option>`).join('')}
        </select>
      </div>
      <div class="step8-stepper">
        ${STEPS_META.map(sm => {
          const isDone = s8State.completedSteps[`${c.id}_${sm.num}`];
          return `<div class="step8-pill ${sm.num === step ? 'active' : ''} ${isDone ? 'done' : ''}" onclick="s8GoStep(${sm.num})">
            <div>${sm.num}. <span class="hindi">${safeEsc(sm.hi)}</span></div>
            <div style="font-size:0.72rem; opacity:0.88;">${safeEsc(sm.en)} ${isDone ? '✓' : ''}</div>
          </div>`;
        }).join('')}
      </div>
    `;

    let bodyHtml = '';

    if (step === 1) {
      bodyHtml = `
        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:14px; padding:16px;">
          <h4 style="color:#065f46; margin-bottom:8px;">1. Learn – <span class="hindi">सीखें</span> (Concept Introduction)</h4>
          <p style="margin-bottom:8px;"><strong>🇬🇧 English:</strong> ${safeEsc(c.learn.en)}</p>
          <p style="margin-bottom:10px;"><strong>🇮🇳 తెలుగు:</strong> ${safeEsc(c.learn.te)}</p>
          <div class="hindi" style="background:#fff; border:1px dashed #059669; border-radius:10px; padding:10px 14px; font-size:1.15rem; font-weight:700; color:#065f46;">
            ✨ ${safeEsc(c.learn.formula)}
          </div>
        </div>
        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 2. Listen – सुनें ▶</button>
        </div>
      `;
    }

    if (step === 2) {
      bodyHtml = `
        <h4 style="margin-bottom:8px;">2. Listen – <span class="hindi">सुनें</span> (Normal & Slow Pronunciation)</h4>
        <p style="font-size:0.84rem; color:var(--muted); margin-bottom:12px;">Tap 🔊 Normal or 🐢 Slow to hear clear Hindi pronunciation.</p>
        <div class="grid-2">
          ${c.listenItems.map(it => `
            <div style="border:1.5px solid #cbd5e1; border-radius:12px; padding:12px; background:#f8fafc;">
              <div class="hindi" style="font-size:1.35rem; font-weight:800; color:#0f172a;">${safeEsc(it.hi)}</div>
              <div style="font-size:0.82rem; color:#475569; margin-bottom:8px;">${safeEsc(it.tr)}</div>
              <button type="button" class="btn btn-primary" style="padding:6px 12px;" data-t="${safeEsc(it.hi)}" onclick="speakHindi(this.dataset.t, 0.92)">🔊 Normal</button>
              <button type="button" class="btn btn-outline" style="padding:6px 12px;" data-t="${safeEsc(it.hi)}" onclick="speakHindi(this.dataset.t, 0.62)">🐢 Slow</button>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 3. Understand – समझें ▶</button>
        </div>
      `;
    }

    if (step === 3) {
      bodyHtml = `
        <h4 style="margin-bottom:8px;">3. Understand – <span class="hindi">समझें</span> (Pictures, Meanings & Sentence Usage)</h4>
        <div class="grid-2">
          ${c.understand.map(u => `
            <div style="border:1.5px solid #fde68a; background:#fffbeb; border-radius:14px; padding:14px;">
              <div style="display:flex; align-items:center; gap:12px; margin-bottom:8px;">
                <span style="font-size:2.6rem;">${safeEsc(u.pic)}</span>
                <div>
                  <div class="hindi" style="font-size:1.3rem; font-weight:800; color:#92400e;">${safeEsc(u.hi)}</div>
                  <div style="font-size:0.82rem; font-weight:600; color:#78350f;">${safeEsc(u.en)} • ${safeEsc(u.te)}</div>
                </div>
              </div>
              <div style="background:#fff; border-radius:10px; padding:9px 11px; border:1px solid #fcd34d;">
                <div class="hindi" style="font-weight:700; color:#0f172a;">"${safeEsc(u.sentence)}"</div>
                <div style="font-size:0.8rem; color:#475569; margin:3px 0 6px;">${safeEsc(u.sentMeaning)}</div>
                <button type="button" class="btn btn-outline" style="padding:4px 10px; font-size:0.78rem;" data-t="${safeEsc(u.sentence)}" onclick="speakHindi(this.dataset.t, 0.88)">🔊 Hear Sentence</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 4. Practise – अभ्यास करें ▶</button>
        </div>
      `;
    }

    if (step === 4) {
      const pr = c.practise;
      const wbTray = s8State.wbTiles.length ? s8State.wbTiles.join('') : 'Tap syllables below...';
      const sfTray = s8State.sfTiles.length ? s8State.sfTiles.join(' ') : 'Tap words below in order...';
      bodyHtml = `
        <h4 style="margin-bottom:10px;">4. Practise – <span class="hindi">अभ्यास करें</span> (5 Interactive Skill Drills)</h4>

        <div class="review-q-card">
          <strong>A. MCQ:</strong> <span class="hindi">${safeEsc(pr.mcq.q)}</span>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
            ${pr.mcq.opts.map(o => `<button type="button" class="btn btn-outline hindi" data-picked="${safeEsc(o)}" data-ans="${safeEsc(pr.mcq.ans)}" onclick="s8CheckMcq(this, this.dataset.picked, this.dataset.ans)">${safeEsc(o)}</button>`).join('')}
          </div>
          <div id="s8McqFb" style="margin-top:6px; font-weight:700; font-size:0.86rem;"></div>
        </div>

        <div class="review-q-card">
          <strong>B. Matching (जोड़ी मिलाएं):</strong>
          <div class="grid-2" style="margin-top:8px;">
            <div>
              ${pr.match.map((m, i) => `<button type="button" class="quiz-option hindi" style="padding:8px 12px; ${s8State.matchedPairs[i] ? 'background:#dcfce7;border-color:#16a34a;' : s8State.matchLeft === i ? 'border-color:#4f46e5;background:#eef2ff;' : ''}" onclick="s8PickMatchLeft(${i})">${safeEsc(m.left)} ${s8State.matchedPairs[i] ? '✅' : ''}</button>`).join('')}
            </div>
            <div>
              ${pr.match.map((m, i) => `<button type="button" class="quiz-option hindi" style="padding:8px 12px; ${s8State.matchedPairs[i] ? 'background:#dcfce7;border-color:#16a34a;' : ''}" onclick="s8PickMatchRight(${i})">${safeEsc(m.right)}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="review-q-card">
          <strong>C. Missing Matra (सही मात्रा चुनें):</strong> <span class="hindi" style="font-size:1.15rem; font-weight:700;">${safeEsc(pr.missingMatra.stem)}</span>
          <div style="margin-top:8px;">
            ${pr.missingMatra.choices.map(ch => `<button type="button" class="dev-key" data-picked="${safeEsc(ch)}" data-ans="${safeEsc(pr.missingMatra.ans)}" data-full="${safeEsc(pr.missingMatra.full)}" onclick="s8CheckMatra(this.dataset.picked, this.dataset.ans, this.dataset.full)">${safeEsc(ch)}</button>`).join('')}
          </div>
          <div id="s8MatraFb" style="margin-top:6px; font-weight:700; font-size:0.86rem;"></div>
        </div>

        <div class="review-q-card">
          <strong>D. Word Building (अक्षर जोड़कर शब्द बनाएं):</strong> ${safeEsc(pr.wordBuild.hint)}
          <div class="tile-tray hindi" style="margin-top:8px; font-size:1.2rem; font-weight:700;">${safeEsc(wbTray)}</div>
          <div>
            ${pr.wordBuild.tiles.map((t, ti) => `<button type="button" class="tile-chip hindi" onclick="s8AddTile('wb', ${ti})">${safeEsc(t)}</button>`).join('')}
            <button type="button" class="btn btn-outline" onclick="s8State.wbTiles=[]; renderEightStepStudio();">Reset</button>
            <button type="button" class="btn btn-primary" data-target="${safeEsc(pr.wordBuild.ans)}" onclick="s8CheckTiles(this.dataset.target, true)">Check Word</button>
          </div>
        </div>

        <div class="review-q-card">
          <strong>E. Sentence Formation (वाक्य निर्माण):</strong> <span class="hindi">${safeEsc(pr.sentenceForm.hint)}</span>
          <div class="tile-tray hindi" style="margin-top:8px; font-size:1.1rem; font-weight:700;">${safeEsc(sfTray)}</div>
          <div>
            ${pr.sentenceForm.tiles.map((t, ti) => `<button type="button" class="tile-chip hindi" onclick="s8AddTile('sf', ${ti})">${safeEsc(t)}</button>`).join('')}
            <button type="button" class="btn btn-outline" onclick="s8State.sfTiles=[]; renderEightStepStudio();">Reset</button>
            <button type="button" class="btn btn-primary" data-target="${safeEsc(pr.sentenceForm.ans)}" onclick="s8CheckTiles(this.dataset.target, false)">Check Sentence</button>
          </div>
        </div>

        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 5. Speak – बोलें ▶</button>
        </div>
      `;
    }

    if (step === 5) {
      bodyHtml = `
        <h4 style="margin-bottom:8px;">5. Speak – <span class="hindi">बोलें</span> (Read Aloud & Pronunciation Check)</h4>
        ${c.speakSentences.map((s, idx) => `
          <div class="review-q-card">
            <div class="hindi" style="font-size:1.25rem; font-weight:700;">${safeEsc(s.hi)}</div>
            <div style="font-size:0.84rem; color:#475569; margin-bottom:8px;">${safeEsc(s.te)}</div>
            <button type="button" class="btn btn-primary" data-t="${safeEsc(s.hi)}" onclick="speakHindi(this.dataset.t, 0.88)">🔊 Listen First</button>
            <button type="button" class="btn btn-secondary" data-t="${safeEsc(s.hi)}" onclick="checkPronunciationWithMic(this.dataset.t, 's8Pron_${idx}', this, '8-Step Speak')">🎙️ Read Aloud & Check</button>
            <div id="s8Pron_${idx}" class="pronounce-box hidden"></div>
          </div>
        `).join('')}
        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 6. Write – लिखें ▶</button>
        </div>
      `;
    }

    if (step === 6) {
      const w = c.write;
      bodyHtml = `
        <h4 style="margin-bottom:10px;">6. Write – <span class="hindi">लिखें</span> (Type Words, Complete Sentences & Dictation)</h4>

        <div class="review-q-card">
          <label>A. Type Hindi Word — ${safeEsc(w.typeHint)}</label>
          <div style="display:flex; gap:8px;">
            <input id="s8TypeInp" class="hindi" onfocus="window.s8SetActiveInput('s8TypeInp')" placeholder="Type in Hindi..." style="margin:0;" />
            <button type="button" class="btn btn-primary" data-target="${safeEsc(w.typeTarget)}" onclick="s8CheckWrite('s8TypeInp', this.dataset.target, 's8WriteFb1')">Check</button>
          </div>
          ${renderDevanagariPad('s8TypeInp')}
          <div id="s8WriteFb1" style="margin-top:6px; font-weight:700;"></div>
        </div>

        <div class="review-q-card">
          <label>B. Complete the Sentence — <span class="hindi">${safeEsc(w.completePrompt)}</span></label>
          <div style="display:flex; gap:8px;">
            <input id="s8CompInp" class="hindi" onfocus="window.s8SetActiveInput('s8CompInp')" placeholder="Type missing word..." style="margin:0;" />
            <button type="button" class="btn btn-primary" data-target="${safeEsc(w.completeAns)}" onclick="s8CheckWrite('s8CompInp', this.dataset.target, 's8WriteFb2')">Check</button>
          </div>
          ${renderDevanagariPad('s8CompInp')}
          <div id="s8WriteFb2" style="margin-top:6px; font-weight:700;"></div>
        </div>

        <div class="review-q-card">
          <label>C. Dictation (श्रुतलेख) — Listen carefully and type the word you hear:</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
            <button type="button" class="btn btn-secondary" data-t="${safeEsc(w.dictationWord)}" onclick="speakHindi(this.dataset.t, 0.85)">🔊 Play Dictation Word</button>
            <button type="button" class="btn btn-outline" data-t="${safeEsc(w.dictationWord)}" onclick="speakHindi(this.dataset.t, 0.6)">🐢 Play Slowly</button>
          </div>
          <div style="display:flex; gap:8px;">
            <input id="s8DictInp" class="hindi" onfocus="window.s8SetActiveInput('s8DictInp')" placeholder="Type dictated word..." style="margin:0;" />
            <button type="button" class="btn btn-primary" data-target="${safeEsc(w.dictationWord)}" onclick="s8CheckWrite('s8DictInp', this.dataset.target, 's8WriteFb3')">Check</button>
          </div>
          ${renderDevanagariPad('s8DictInp')}
          <div id="s8WriteFb3" style="margin-top:6px; font-weight:700;"></div>
        </div>

        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 7. Test – जाँचें ▶</button>
        </div>
      `;
    }

    if (step === 7) {
      let score = 0;
      c.test.forEach((q, qi) => { if (s8State.testAns[qi] === q.ans) score++; });
      bodyHtml = `
        <h4 style="margin-bottom:10px;">7. Test – <span class="hindi">जाँचें</span> (5-Question Concept Check)</h4>
        ${c.test.map((q, qi) => `
          <div class="review-q-card ${s8State.testSubmitted ? (s8State.testAns[qi] === q.ans ? 'ok' : 'bad') : ''}">
            <p class="hindi" style="font-weight:700; margin-bottom:8px;">${qi + 1}. ${safeEsc(q.q)}</p>
            ${q.opts.map((opt, oi) => `
              <button type="button" class="quiz-option hindi ${s8State.testAns[qi] === opt ? 'selected' : ''}" data-qi="${qi}" data-oi="${oi}" ${s8State.testSubmitted ? 'disabled' : ''} onclick="s8PickTestOpt(this)">
                ${safeEsc(opt)} ${s8State.testSubmitted && opt === q.ans ? '✅' : ''}
              </button>
            `).join('')}
          </div>
        `).join('')}
        ${!s8State.testSubmitted
          ? `<button type="button" class="btn btn-primary" style="width:100%;" onclick="s8SubmitConceptTest()">Submit Concept Test</button>`
          : `<div class="feedback-bar ok">🎉 Test Score: ${score} / ${c.test.length} (${Math.round((score / c.test.length) * 100)}%)</div>
             <div style="margin-top:12px; text-align:right;"><button type="button" class="btn btn-primary" onclick="s8NextStep()">Next: 8. Revise – दोहराएँ ▶</button></div>`}
      `;
    }

    if (step === 8) {
      let mistakes = [];
      try { mistakes = JSON.parse(localStorage.getItem(getMistakesStorageKey()) || '[]'); } catch (e) {}
      const prevCards = GUIDED_CONCEPTS.flatMap(gc =>
        (gc.understand || []).map(u => ({
          front: u.hi,
          back: `${u.en} (${u.te}) — ${u.sentence}`
        }))
      );
      const total = prevCards.length || 1;
      const safeIdx = ((s8State.reviseIdx % total) + total) % total;
      const card = prevCards[safeIdx] || { front: 'किताब', back: 'Book (పుస్తకం)' };

      bodyHtml = `
        <h4 style="margin-bottom:8px;">8. Revise – <span class="hindi">दोहराएँ</span> (Revisit Mistakes & Learned Concepts)</h4>
        <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:14px; padding:18px; text-align:center; margin-bottom:14px;">
          <div style="font-size:0.78rem; font-weight:700; color:#4338ca; margin-bottom:6px;">🔄 Concept Flashcard (${safeIdx + 1} / ${total})</div>
          <div class="hindi" style="font-size:1.7rem; font-weight:800; color:#1e1b4b; margin:8px 0;">
            ${s8State.reviseFlipped ? safeEsc(card.back) : safeEsc(card.front)}
          </div>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <button type="button" class="btn btn-outline" data-t="${safeEsc(card.front)}" onclick="speakHindi(this.dataset.t, 0.88)">🔊 Listen</button>
            <button type="button" class="btn btn-secondary" onclick="s8FlipReviseCard()">🔄 Flip Card</button>
            <button type="button" class="btn btn-primary" onclick="s8NextReviseCard()">Next Card ▶</button>
          </div>
        </div>

        <div class="review-q-card">
          <strong>🧠 Saved Mistakes to Revisit (${mistakes.length}):</strong>
          ${mistakes.length
            ? mistakes.slice(0, 5).map(m => `<div style="margin-top:6px; padding:8px; background:#fff; border-radius:8px; border:1px solid #fecaca;"><span class="hindi"><strong>Q:</strong> ${safeEsc(m.prompt)}</span><br><span style="color:#15803d; font-weight:700;">✅ Answer: ${safeEsc(m.answer)}</span></div>`).join('')
            : `<p style="font-size:0.85rem; color:#15803d; margin-top:6px;">🌟 Zero pending mistakes! You are up to date.</p>`}
        </div>

        <div style="margin-top:14px; text-align:right;">
          <button type="button" class="btn btn-gold" onclick="s8NextStep()">🏆 Complete 8-Step Loop (+10 XP)</button>
        </div>
      `;
    }

    root.innerHTML = headerHtml + bodyHtml;
  };

  window.s8PickTestOpt = function(btn) {
    if (s8State.testSubmitted || !btn) return;
    const c = GUIDED_CONCEPTS[s8State.conceptIdx] || GUIDED_CONCEPTS[0];
    const qi = Number(btn.dataset.qi);
    const oi = Number(btn.dataset.oi);
    const q = c.test[qi];
    if (!q || !Array.isArray(q.opts) || q.opts[oi] === undefined) return;
    s8State.testAns[qi] = q.opts[oi];
    renderEightStepStudio();
  };

  window.s8CheckMcq = function(btn, picked, ans) {
    const ok = picked === ans;
    const fb = document.getElementById('s8McqFb');
    if (fb) {
      fb.style.color = ok ? '#15803d' : '#b45309';
      fb.textContent = ok ? '✅ सही उत्तर! (+5 XP)' : `❌ सही उत्तर है: ${ans}`;
    }
    if (ok) speakHindi(ans, 0.9);
  };

  window.s8PickMatchLeft = function(i) { s8State.matchLeft = i; renderEightStepStudio(); };
  window.s8PickMatchRight = function(i) {
    if (s8State.matchLeft === null) { if (typeof showToast === 'function') showToast('Tap a Hindi word on the left first.'); return; }
    if (s8State.matchLeft === i) {
      s8State.matchedPairs[i] = true;
      s8State.matchLeft = null;
      speakHindi(GUIDED_CONCEPTS[s8State.conceptIdx].practise.match[i].left, 0.9);
    } else {
      if (typeof showToast === 'function') showToast('Try again — not a matching pair.');
    }
    renderEightStepStudio();
  };

  window.s8CheckMatra = function(picked, ans, fullWord) {
    const ok = picked === ans;
    const fb = document.getElementById('s8MatraFb');
    if (fb) {
      fb.style.color = ok ? '#15803d' : '#b45309';
      fb.textContent = ok ? `✅ शाबाश! पूरा शब्द: ${fullWord}` : `❌ सही मात्रा है "${ans}" → ${fullWord}`;
    }
    speakHindi(fullWord, 0.88);
  };

  window.s8CheckTiles = function(target, isWord) {
    const built = isWord ? s8State.wbTiles.join('') : s8State.sfTiles.join(' ');
    if (built === target) {
      if (typeof showToast === 'function') showToast('✅ बिल्कुल सही! ' + target);
      speakHindi(target, 0.9);
    } else {
      if (typeof showToast === 'function') showToast('❌ क्रम फिर से जाँचें (Check order again).');
    }
  };

  window.s8CheckWrite = function(inpId, target, fbId) {
    const val = (document.getElementById(inpId)?.value || '').trim();
    const fb = document.getElementById(fbId);
    const ok = val === target;
    if (fb) {
      fb.style.color = ok ? '#15803d' : '#b45309';
      fb.textContent = ok ? `✅ बहुत सुंदर! सही लिखा: ${target}` : `❌ सही वर्तनी (Correct): ${target}`;
    }
    speakHindi(target, 0.88);
  };

  window.s8SubmitConceptTest = async function() {
    const c = GUIDED_CONCEPTS[s8State.conceptIdx] || GUIDED_CONCEPTS[0];
    let score = 0;
    c.test.forEach((q, qi) => {
      if (s8State.testAns[qi] === q.ans) score++;
      else {
        try {
          const key = getMistakesStorageKey();
          const list = JSON.parse(localStorage.getItem(key) || '[]');
          if (!list.some(m => m.prompt === q.q)) {
            list.unshift({ id: 's8_' + Date.now() + qi, prompt: q.q, answer: q.ans, options: q.opts });
            localStorage.setItem(key, JSON.stringify(list.slice(0, 30)));
          }
        } catch (e) {}
      }
    });
    s8State.testSubmitted = true;
    renderEightStepStudio();
    if (typeof logPracticeToSupabase === 'function') {
      await logPracticeToSupabase('8-Step Concept Test', c.titleHi, score, c.test.length);
    }
  };

  window.syncGuidedConceptsFromSupabase = async function(selectNewest = false) {
    if (typeof sb === 'undefined' || !sb) return;
    try {
      const { data, error } = await sb
        .from('lessons')
        .select('*')
        .eq('material_type', 'GUIDED_CONCEPT')
        .order('created_at', { ascending: true });
      if (!error && Array.isArray(data)) {
        GUIDED_CONCEPTS.splice(BUILTIN_GUIDED_COUNT);
        data.forEach(row => {
          try {
            const parsed = JSON.parse(row.hindi_text || '{}');
            if (parsed && parsed.titleHi && parsed.learn && Array.isArray(parsed.test)) {
              parsed._dbId = row.id;
              GUIDED_CONCEPTS.push(parsed);
            }
          } catch (e) {}
        });
        if (selectNewest && GUIDED_CONCEPTS.length > BUILTIN_GUIDED_COUNT) {
          s8State.conceptIdx = GUIDED_CONCEPTS.length - 1;
        } else {
          s8State.conceptIdx = Math.floor(Date.now() / 86400000) % GUIDED_CONCEPTS.length;
        }
        renderEightStepStudio();
      }
    } catch (e) { console.warn('Guided concepts sync warning:', e); }
  };

  window.toggleOwnerKeyVisibility = function() {
    const inp = document.getElementById('ownerGeminiApiKeyInput');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  };

  window.loadOwnerGeminiKeyUI = async function() {
    let key = '';
    try { key = localStorage.getItem(OWNER_GEMINI_LOCAL_KEY) || ''; } catch (e) {}
    const inp = document.getElementById('ownerGeminiApiKeyInput');
    const badge = document.getElementById('ownerAiKeyStatusBadge');
    if (inp && key) inp.value = key;
    if (badge) {
      badge.textContent = key ? '✅ Local Key Ready' : '⚠️ Paste API Key';
      badge.className = key ? 'badge' : 'badge badge-amber';
    }
    return key;
  };

  window.saveOwnerGeminiKey = async function() {
    const inp = document.getElementById('ownerGeminiApiKeyInput');
    const key = (inp ? inp.value : '').trim();
    if (!key) { showToast('Please paste your Gemini API Key first.'); return; }
    try { localStorage.setItem(OWNER_GEMINI_LOCAL_KEY, key); } catch (e) {}
    await loadOwnerGeminiKeyUI();
    showToast('🔑 Gemini API Key saved locally in this browser.');
  };

  window.loadOwnerGuidedConcepts = async function() {
    const wrap = document.getElementById('ownerGuidedConceptsListWrap');
    if (!wrap || typeof sb === 'undefined' || !sb) return;
    const { data } = await sb.from('lessons').select('*').eq('material_type', 'GUIDED_CONCEPT').order('created_at', { ascending: false });
    const rows = data || [];
    if (!rows.length) {
      wrap.innerHTML = `<p style="font-size:0.82rem; color:#475569;">${BUILTIN_GUIDED_COUNT} built-in SCERT concepts are live. Generate your first AI 8-Step concept above!</p>`;
      return;
    }
    wrap.innerHTML = `<div style="font-size:0.82rem; font-weight:700; color:#1e1b4b; margin-bottom:6px;">Published AI 8-Step Concepts (${rows.length}):</div>` +
      rows.map(r => `
        <span class="badge badge-blue" style="margin:3px; padding:6px 10px;">
          🧭 <span class="hindi">${safeEsc(r.title)}</span> (${safeEsc(r.class_name || 'ALL')})
          <button type="button" style="border:none; background:none; color:#dc2626; font-weight:700; margin-left:6px; cursor:pointer;" onclick="deleteOwnerGuidedConcept(${Number(r.id)})">✕</button>
        </span>
      `).join('');
  };

  window.deleteOwnerGuidedConcept = async function(dbId) {
    if (typeof askConfirm === 'function' && !(await askConfirm('Delete this AI-generated 8-Step concept?'))) return;
    await sb.from('lessons').delete().eq('id', dbId);
    showToast('Concept removed.');
    loadOwnerGuidedConcepts();
  };

  window.generateAndPublish8StepConcept = async function() {
    const key = await loadOwnerGeminiKeyUI();
    if (!key) {
      showToast('Paste your Gemini API Key and click Save Key first.');
      return;
    }
    const AUTO_TOPICS = [
      'समास और उसके भेद (Compound Words - SCERT Class 8-10)',
      'उपसर्ग और प्रत्यय (Prefixes & Suffixes - SCERT Class 7-9)',
      'पर्यायवाची शब्द (Synonyms - SCERT Class 6-8)',
      'विलोम शब्द (Antonyms - SCERT Class 6-8)',
      'कारक और विभक्ति चिह्न (Case Markers - SCERT Class 7-9)',
      'क्रिया और उसके भेद (Verbs - SCERT Class 6-8)',
      'वाक्य के प्रकार (Types of Sentences - SCERT Class 8-10)',
      'ईदगाह पाठ के कठिन शब्द और मुहावरे (SCERT Class 8)',
      'हमारा पर्यावरण और पेड़ (SCERT Class 7)',
      'भारतीय त्योहार और संस्कृति (SCERT Class 6)'
    ];
    const customTopic = (document.getElementById('owner8StepTopicInput')?.value || '').trim();
    const dayIdx = Math.floor(Date.now() / 86400000);
    const topic = customTopic || AUTO_TOPICS[dayIdx % AUTO_TOPICS.length];
    const cls = document.getElementById('owner8StepClassInput')?.value || 'ALL';

    const btn = document.getElementById('btnGen8StepConcept');
    const origLabel = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '⏳ Generating 8-Step Module...'; }

    const prompt = `Create 1 complete Hindi learning module for Telangana ZPHS Class 6-10 students on the topic: "${topic}".
Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary):
{
  "id": "ai_${Date.now()}",
  "titleHi": "Hindi title",
  "titleEn": "English title",
  "learn": {
    "en": "Clear 2-sentence English explanation",
    "te": "Clear 2-sentence Telugu explanation in Telugu script",
    "formula": "Short example formula separated by |"
  },
  "listenItems": [
    { "hi": "Hindi word or short sentence 1", "tr": "Transliteration (English / Telugu)" },
    { "hi": "Hindi word or short sentence 2", "tr": "Transliteration (English / Telugu)" },
    { "hi": "Hindi word or short sentence 3", "tr": "Transliteration (English / Telugu)" }
  ],
  "understand": [
    { "pic": "📘", "hi": "Word 1", "en": "English", "te": "తెలుగు", "sentence": "Simple Hindi sentence 1", "sentMeaning": "English / Telugu meaning" },
    { "pic": "🌟", "hi": "Word 2", "en": "English", "te": "తెలుగు", "sentence": "Simple Hindi sentence 2", "sentMeaning": "English / Telugu meaning" },
    { "pic": "🎯", "hi": "Word 3", "en": "English", "te": "తెలుగు", "sentence": "Simple Hindi sentence 3", "sentMeaning": "English / Telugu meaning" }
  ],
  "practise": {
    "mcq": { "q": "Hindi MCQ question", "opts": ["Opt1", "Opt2", "Opt3", "Opt4"], "ans": "Opt1" },
    "match": [
      { "left": "Hindi 1", "right": "Meaning 1" },
      { "left": "Hindi 2", "right": "Meaning 2" },
      { "left": "Hindi 3", "right": "Meaning 3" }
    ],
    "missingMatra": { "stem": "शब्द _ रूप", "choices": ["ा", "ि", "ी", "े"], "ans": "ा", "full": "पूरा शब्द" },
    "wordBuild": { "hint": "Build Hindi word:", "tiles": ["अ", "क्ष", "र"], "ans": "अक्षर" },
    "sentenceForm": { "hint": "Arrange into a sentence:", "tiles": ["है।", "यह", "सुंदर"], "ans": "यह सुंदर है।" }
  },
  "speakSentences": [
    { "hi": "Simple Hindi sentence 1", "te": "తెలుగు అర్థం 1" },
    { "hi": "Simple Hindi sentence 2", "te": "తెలుగు అర్థం 2" }
  ],
  "write": {
    "typeTarget": "HindiWord",
    "typeHint": "Type the Hindi word for ...",
    "completePrompt": "वाक्य में ___ भरें।",
    "completeAns": "शब्द",
    "dictationWord": "श्रुतलेखशब्द"
  },
  "test": [
    { "q": "Q1 in Hindi", "opts": ["A", "B", "C", "D"], "ans": "A" },
    { "q": "Q2 in Hindi", "opts": ["A", "B", "C", "D"], "ans": "A" },
    { "q": "Q3 in Hindi", "opts": ["A", "B", "C", "D"], "ans": "A" },
    { "q": "Q4 in Hindi", "opts": ["A", "B", "C", "D"], "ans": "A" },
    { "q": "Q5 in Hindi", "opts": ["A", "B", "C", "D"], "ans": "A" }
  ]
}`;

    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.5 }
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message || 'Gemini API request failed');

      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleanJson = rawText.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
      const conceptObj = JSON.parse(cleanJson);

      const { error } = await sb.from('lessons').insert([{
        title: conceptObj.titleHi || topic,
        class_name: cls,
        board: 'Telangana State Board',
        material_type: 'GUIDED_CONCEPT',
        hindi_text: JSON.stringify(conceptObj),
        meaning_helper: conceptObj.titleEn || ''
      }]);
      if (error) throw new Error(error.message);

      if (document.getElementById('owner8StepTopicInput')) document.getElementById('owner8StepTopicInput').value = '';
      showToast(`🎉 Published "${conceptObj.titleHi}" to Student 8-Step Studio!`);
      await loadOwnerGuidedConcepts();
    } catch (err) {
      showToast('AI Generator Error: ' + err.message);
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = origLabel; }
    }
  };

  mountEightStepContainer();
  if (typeof syncGuidedConceptsFromSupabase === 'function') {
    setTimeout(() => syncGuidedConceptsFromSupabase(true), 800);
  }
})();