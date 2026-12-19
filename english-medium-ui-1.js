/* english-medium-ui-1.js — Kiolesura cha English Medium (Shule ya Msingi: Awali–Darasa la 7)
   ------------------------------------------------------------------------------------------------
   - Inatafsiri MANDHARI ya programu (lebo, vitufe, vichwa, maelezo, placeholder, orodha za Darasa/Somo, ujumbe wa alert) kuwa Kiingereza
     pale TU: chaguo la lugha ni English Medium (MsEM.medium() === 'en') NA ngazi ni Msingi (currentNgazi === 'msingi').
   - Njia ni ileile ya Sekondari (kamusi + MutationObserver): thamani (value) za orodha HAZIBADILIKI, maandishi ya asili yanahifadhiwa
     na yanarudishwa mara Kiswahili Medium inapochaguliwa. Sekondari haiguswi (masharti ni ya kipekee).
   - Hati zinazotoka (.output-body) na karatasi ya Andalio (#an_paper) hazitafsiriwi na kamusi kuu: zinashughulikiwa na MsEM, MsEMExam
     (isipokuwa lebo za kudumu za karatasi ya Andalio, ambazo zina kamusi ndogo ya PAPER hapa chini).
   - Masomo ya Kiswahili, Kusoma, Kuandika, Kifaransa, Kiarabu, Kichina: majina yanabaki; kiolesura kinafuata chaguo la medium.
   - Kuzima: window.MS_EM_UI_DISABLED = true (au ondoa <script>). Kukagua maandishi yaliyobaki Kiswahili: MsEMUI.missing() kwenye console.
   - Kamusi ni nakala ya kamusi ya Sekondari (iliyorekebishwa kwa Msingi) + maingizo mapya; ongeza maingizo kwenye DICT / PAPER / MICHORO. */
(function(){
  'use strict';
  if(window.MS_EM_UI_DISABLED === true) return;

  var DICT = {
"Shule ya Msingi": "Primary School",
"Sekondari": "Secondary",
"Dashibodi": "Dashboard",
"← Rudi Dashibodi": "← Back to Dashboard",
"Toka": "Log out",
"Kutunga Mitihani": "Exam Setting",
"Marking Scheme": "Marking Scheme",
"Andalio la Somo": "Lesson Plan",
"Azimio la Kazi": "Scheme of Work",
"Tathmini ya Haraka": "Quick Assessment",
"Ratiba ya Shule": "School Timetable",
"Kituo cha Alama": "Assessment Hub",
"Benki ya Maswali": "Question Bank",
"Tengeneza mtihani kamili wenye sehemu na muundo sahihi kwa somo na darasa/kidato ulichochagua.": "Generate a complete exam with sections and the correct format for the subject and form you selected.",
"Tengeneza mwongozo wa majibu na mgawanyo wa alama kwa mtihani au mazoezi.": "Generate an answer guide and mark allocation for an exam or exercise.",
"Andalio kamili la somo moja: malengo, hatua za ufundishaji, tathmini, kazi ya ziada.": "A complete plan for one lesson: objectives, teaching steps, assessment and extra work.",
"Mpango wa muhula mzima: mada kwa kila wiki, umahiri unaotarajiwa, idadi ya vipindi.": "A full-term plan: topics for each week, expected competences and number of periods.",
"Kazi fupi za darasani/homework za kupima uelewa wa mada moja papo hapo.": "Short classwork/homework tasks to check understanding of one topic on the spot.",
"Weka taarifa za muda wa vipindi na mapumziko kwa shule ya msingi na sekondari — kila ngazi na mpangilio wake.": "Set period times and breaks for primary and secondary schools — each level with its own arrangement.",
"Benki ya Maswali (Offline)": "Question Bank (Offline)",
"Hifadhi maswali yako mwenyewe na uyachanganye kiotomatiki kutengeneza mtihani — bila intaneti, bila AI.": "Save your own questions and mix them automatically to build an exam — no internet, no AI.",
"Zana za Kuchora (Offline)": "Drawing Tools (Offline)",
"Chora maumbo, ramani rahisi, michoro ya sayansi na chati, au ingiza picha kutoka Gallery — bila intaneti. Hifadhi na utumie kwenye maswali na mitihani.": "Draw shapes, simple maps, science diagrams and charts, or insert pictures from the Gallery — no internet. Save and use them in questions and exams.",
"Kituo cha Alama (Assessment Hub)": "Assessment Hub",
"Ingiza alama za wanafunzi, ona uchambuzi wa ufaulu, na tengeneza ripoti ya darasa.": "Enter students’ marks, view performance analysis and generate a class report.",
"Darasa/Kidato": "Class",
"Darasa / Kidato": "Class",
"Kidato": "Class",
"Darasa": "Class",
"Somo": "Subject",
"Mada": "Topic",
"Nakili": "Copy",
"⬇️ Pakua Word": "⬇️ Download Word",
"⬇️ Pakua Excel": "⬇️ Download Excel",
"Chapisha": "Print",
"Jumla": "Total",
"Mada/vipengele vilivyofundishwa": "Topics/items taught",
"Jina la shule (hiari)": "School name (optional)",
"Toleo (hiari)": "Version (optional)",
"— Bila toleo —": "— No version —",
"Toleo A": "Version A",
"Toleo B": "Version B",
"Toleo C": "Version C",
"Tengeneza Mtihani": "Generate Exam",
"MTIHANI": "EXAM",
"💾 Hifadhi kwenye Benki": "💾 Save to Bank",
"Mtihani wako utaonekana hapa.": "Your exam will appear here.",
"mfano: Ukoloni Tanganyika, harakati za uhuru, viongozi wa TANU": "e.g. Colonialism in Tanganyika, independence movements, TANU leaders",
"mfano: Shule ya Msingi Mlimani": "e.g. Mlimani Primary School",
"Bandika maswali (hiari — kama huna, mfumo utatengeneza yake mwenyewe)": "Paste questions (optional — if you have none, the system will create its own)",
"Tengeneza Marking Scheme": "Generate Marking Scheme",
"Mwongozo utakuwa na majibu sahihi na mgawanyo wa alama kwa kila swali.": "The guide will contain the correct answers and mark allocation for each question.",
"Mwongozo wa majibu utaonekana hapa.": "The answer guide will appear here.",
"mfano: Vita vya Kwanza vya Dunia": "e.g. The First World War",
"Bandika maswali ya mtihani wako hapa, au acha wazi": "Paste your exam questions here, or leave blank",
"Muda wa somo": "Lesson duration",
"Dakika 35": "35 minutes",
"Dakika 40": "40 minutes",
"Dakika 45": "45 minutes",
"Dakika 80 (double)": "80 minutes (double)",
"Mada ndogo": "Sub-topic",
"KIPENGELE MAHUSUSI CHA KUFUNDISHA KATIKA KIPINDI HIKI": "SPECIFIC ITEM TO TEACH IN THIS PERIOD",
"Maelezo ya ziada (hiari)": "Additional notes (optional)",
"Tengeneza Andalio": "Generate Lesson Plan",
"⚡ Tengeneza": "⚡ Generate",
"🔒 Funga Kuhariri": "🔒 Lock Editing",
"✏️ Hariri": "✏️ Edit",
"💾 Hifadhi": "💾 Save",
"📋 Nakili": "📋 Copy",
"🖨️ Chapisha": "🖨️ Print",
"mfano: Vyombo vya kutoa haki": "e.g. Justice institutions",
"mfano: Mahakama": "e.g. The Courts",
"mfano: wanafunzi tayari wanajua matukio ya ukoloni": "e.g. students already know the events of colonialism",
"Fungua": "Open",
"Futa": "Delete",
"📅 Kalenda ya Mihula ya Masomo": "📅 Term Calendar",
"Mihula": "Terms",
"Kufungua": "Opening",
"Likizo Fupi": "Short Holiday",
"Kufunga": "Closing",
"Idadi ya siku za masomo": "Number of school days",
"Muhula 1": "Term 1",
"Muhula 2": "Term 2",
"Jina la Shule": "School Name",
"Jina la Mwalimu": "Teacher's Name",
"Kipindi cha azimio (huamuliwa na darasa)": "Scheme period (determined by form)",
"Muhula wa Kwanza": "First Term",
"Muhula wa Pili": "Second Term",
"Mwaka": "Year",
"Idadi ya wiki za muhula (hujazwa kutoka kalenda; hutumika pekee kalenda ikikosa tarehe)": "Number of term weeks (filled from the calendar; used only when the calendar lacks dates)",
"Mada kuu zitakazofundishwa (moja kwa mstari, hiari)": "Main topics to be taught (one per line, optional)",
"Tengeneza Azimio la Kazi": "Generate Scheme of Work",
"🎨 AZIMIO COVER DESIGNER": "🎨 SCHEME OF WORK COVER DESIGNER",
"Kava: imezimwa": "Cover: off",
"AZIMIO LA KAZI": "SCHEME OF WORK",
"💾 Hifadhi Azimio": "💾 Save Scheme of Work",
"Azimio la kazi litaonekana hapa.": "The scheme of work will appear here.",
"🗂️ Maazimio Yaliyohifadhiwa": "🗂️ Saved Schemes of Work",
"mfano: Shule ya Msingi Kilimani": "e.g. Kilimani Primary School",
"Jina lako": "Your name",
"mfano: 2027": "e.g. 2027",
"mfano: Ukoloni Harakati za Uhuru Uongozi baada ya Uhuru": "e.g. Colonialism / Independence movements / Leadership after independence",
"Aina ya tathmini": "Type of assessment",
"Kazi ya darasani": "Classwork",
"Tathmini ya kuingia darasani (dakika 5-10)": "Entry assessment (5-10 minutes)",
"Tengeneza Tathmini": "Generate Assessment",
"Utapata maswali machache ya haraka pamoja na rubric fupi ya kutolea alama.": "You will get a few quick questions together with a short marking rubric.",
"TATHMINI": "ASSESSMENT",
"Tathmini yako itaonekana hapa.": "Your assessment will appear here.",
"mfano: Mzunguko wa maji": "e.g. The water cycle",
"Muda wa Vipindi na Mapumziko — Shule ya Msingi": "Period Times and Breaks — Primary School",
"Muda wa Kuanza Shule": "School Start Time",
"Idadi ya Vipindi kwa Siku": "Number of Periods per Day",
"Muda wa Kipindi Kimoja (dakika)": "Length of One Period (minutes)",
"Siku za Shule": "School Days",
"Jumatatu": "Monday",
"Jumanne": "Tuesday",
"Jumatano": "Wednesday",
"Alhamisi": "Thursday",
"Ijumaa": "Friday",
"Jumamosi": "Saturday",
"Mapumziko — Msingi": "Breaks — Primary",
"Jina la Mapumziko": "Break Name",
"Baada ya Kipindi Na.": "After Period No.",
"Dakika": "Minutes",
"+ Ongeza Mapumziko": "+ Add Break",
"Muda Halisi wa Kila Kipindi — Msingi": "Actual Time of Each Period — Primary",
"Kipindi": "Period",
"Kuanza": "Start",
"Kumaliza": "End",
"↺ Rudisha Muda wa Kawaida": "↺ Reset to Default Times",
"Masomo na Vipindi kwa Wiki — Msingi": "Subjects and Periods per Week — Primary",
"Mwalimu": "Teacher",
"Vipindi/Wiki": "Periods/Week",
"Shughuli Nyingine (Baada ya Vipindi vya Masomo)": "Other Activities (After Lessons)",
"Muda wa Shughuli Nyingine (dakika)": "Length of Other Activities (minutes)",
"Siku": "Day",
"Shughuli Nyingine": "Other Activity",
"Tengeneza Ratiba Kamili — Msingi": "Generate Full Timetable — Primary",
"⚡ Tengeneza Ratiba Kamili": "⚡ Generate Full Timetable",
"⬇️ Pakua Excel (.xlsx)": "⬇️ Download Excel (.xlsx)",
"⬇️ Pakua Word (.docx)": "⬇️ Download Word (.docx)",
"Ratiba ya Somo Moja — Msingi": "Single-Subject Timetable — Primary",
"Onyesha Ratiba ya Somo": "Show Subject Timetable",
"Muda wa Vipindi na Mapumziko — Sekondari": "Period Times and Breaks — Secondary",
"Mapumziko — Sekondari": "Breaks — Secondary",
"Muda Halisi wa Kila Kipindi — Sekondari": "Actual Time of Each Period — Secondary",
"Masomo na Vipindi kwa Wiki — Sekondari": "Subjects and Periods per Week — Secondary",
"Tengeneza Ratiba Kamili — Sekondari": "Generate Full Timetable — Secondary",
"Ratiba ya Somo Moja — Sekondari": "Single-Subject Timetable — Secondary",
"Hifadhi Taarifa za Ratiba": "Save Timetable Information",
"mfano Mapumziko Mafupi": "e.g. Short Break",
"Futa mapumziko haya": "Delete this break",
"mfano A.S": "e.g. A.S",
"mfano Usafi / Michezo": "e.g. Cleaning / Sports",
"Ingiza Matokeo": "Enter Results",
"⚡ Ingizo la Haraka": "⚡ Quick Entry",
"📋 Template ya Matokeo": "📋 Results Template",
"Tathmini Mtandaoni (Mfano)": "Online Assessment (Demo)",
"Ripoti ya Darasa": "Class Report",
"Jina la Mtihani/Mazoezi": "Exam/Exercise Name",
"Alama za Ufaulu (kiwango cha chini)": "Pass Mark (minimum)",
"Jina la Mwanafunzi": "Student Name",
"Alama (0-100)": "Marks (0-100)",
"Ondoa": "Remove",
"+ Ongeza Mwanafunzi": "+ Add Student",
"Kokotoa Matokeo": "Calculate Results",
"Uchambuzi wa Ufaulu wa Darasa": "Class Performance Analysis",
"Aina ya Assessment": "Type of Assessment",
"Jaribio": "Test",
"Mtihani": "Exam",
"Mtihani wa Mwezi": "Monthly Exam",
"Mtihani wa Muhula": "Term Exam",
"Mtihani wa Mwisho wa Mwaka": "End-of-Year Exam",
"Mtihani wa Majaribio (Mock)": "Mock Exam",
"Jina / Mada ya Assessment (si lazima)": "Assessment Name / Topic (optional)",
"Alama za Juu kwa kila somo": "Maximum Marks per Subject",
"Ingiza alama kwa mpangilio wowote — mstari mmoja kwa kila alama:": "Enter marks in any order — one line per mark:",
"Chambua": "Analyse",
"Weka Mfano": "Insert Sample",
"Futa Maandishi": "Clear Text",
"📷 SOMA MATOKEO KWA PICHA": "📷 READ RESULTS FROM A PICTURE",
"Assessment Zilizohifadhiwa": "Saved Assessments",
"Bado hakuna assessment iliyohifadhiwa.": "No assessment has been saved yet.",
"Swali 1 la 10": "Question 1 of 10",
"Kiongozi aliyeasisi chama cha TANU mwaka 1954 alikuwa nani?": "Who was the leader who founded the TANU party in 1954?",
"Tuma Jibu (alama huhesabiwa kiotomatiki)": "Submit Answer (marks are calculated automatically)",
"RIPOTI YA DARASA": "CLASS REPORT",
"mfano: Mtihani wa Mtaa - Maarifa ya Jamii": "e.g. Street Test - Social Studies",
"Jina la mwanafunzi": "Student name",
"mfano: Muhula wa 2, Wiki ya 3": "e.g. Term 2, Week 3",
"Maandishi yamebadilika tangu uchambuzi wa mwisho. Bonyeza \"Chambua\" tena kabla ya kuhifadhi.": "The text has changed since the last analysis. Press \"Analyse\" again before saving.",
"🗂️ Mitihani Mizima Iliyohifadhiwa (inafunguka bila intaneti)": "🗂️ Saved Full Exams (opens offline)",
"Tafuta kichwa/mada": "Search title/topic",
"Tarehe: kuanzia — hadi": "Date: from — to",
"⬇️ Nakala rudufu ya mitihani na michoro (.json)": "⬇️ Backup of exams and drawings (.json)",
"⬆️ Rejesha (.json)": "⬆️ Restore (.json)",
"➕ Ongeza Swali kwenye Benki Yako": "➕ Add a Question to Your Bank",
"Mada (hiari)": "Topic (optional)",
"Swali": "Question",
"Chaguo A": "Option A",
"Chaguo B": "Option B",
"Chaguo C": "Option C",
"Chaguo D": "Option D",
"Chaguo E (hiari)": "Option E (optional)",
"Jibu Sahihi": "Correct Answer",
"💾 Hifadhi Swali": "💾 Save Question",
"🎲 Tengeneza Mtihani kutoka Benki": "🎲 Generate Exam from Bank",
"Mada (hiari — acha wazi kutumia zote)": "Topic (optional — leave blank to use all)",
"Idadi ya maswali": "Number of questions",
"Badilisha majina/visawe ili maswali yasifanane kila mara (visawe tu — namba za Hisabati haziguswi)": "Change names/synonyms so questions do not look the same every time (synonyms only — Mathematics numbers are not touched)",
"🎲 Changanya na Tengeneza": "🎲 Shuffle and Generate",
"Hii hufanya kazi bila intaneti kabisa — inatumia maswali uliyohifadhi tu.": "This works completely offline — it uses only the questions you saved.",
"📦 Hifadhi/Rejesha Benki Nzima": "📦 Backup/Restore Entire Bank",
"⬇️ Pakua Benki (.json)": "⬇️ Download Bank (.json)",
"⬆️ Pandisha Benki (.json)": "⬆️ Upload Bank (.json)",
"BENKI YA MASWALI": "QUESTION BANK",
"Mtihani uliotengenezwa kutoka benki yako utaonekana hapa.": "The exam generated from your bank will appear here.",
"Maswali Yaliyohifadhiwa (Darasa/Somo lililochaguliwa juu)": "Saved Questions (selected Class/Subject above)",
"mf. Ukoloni": "e.g. Colonialism",
"mfano: Ukoloni, Milinganyo sahili": "e.g. Colonialism, Simple equations",
"Andika swali hapa...": "Type the question here...",
"Inatengeneza...": "Generating...",
"Imenakiliwa!": "Copied!",
"Inapakia onyesho...": "Loading preview...",
"Inatayarisha Word...": "Preparing Word...",
"Inatengeneza Azimio la Kazi...": "Generating Scheme of Work...",
"Taarifa za ratiba zimehifadhiwa ✓": "Timetable information saved ✓",
"Imehifadhiwa kwa kikao hiki tu — kivinjari hakiruhusu uhifadhi wa kudumu.": "Saved for this session only — the browser does not allow permanent storage.",
"Tafadhali andika kipengele mahususi cha kufundisha katika kipindi hiki kwanza.": "Please first write the specific item to teach in this period.",
"Andika kipengele mahususi cha kipindi na utengeneze andalio kabla ya kuhifadhi.": "Write the specific item for the period and generate the lesson plan before saving.",
"Tengeneza andalio kwanza kisha ubonyeze Hifadhi.": "Generate the lesson plan first, then press Save.",
"Imeshindikana kuhifadhi (hifadhi ya kivinjari huenda imejaa). Tumia \"Pakua Word\" kuhifadhi nakala.": "Saving failed (browser storage may be full). Use \"Download Word\" to keep a copy.",
"Andika Jina la Shule na Jina la Mwalimu kabla ya kutengeneza Azimio.": "Enter the School Name and Teacher's Name before generating the Scheme of Work.",
"Haijathibitishwa. Hakiki jina na shule kisha jaribu tena.": "Not verified. Check the name and school, then try again.",
"Imeshindwa kuhifadhi — nafasi ya kivinjari imejaa au imezuiwa. Futa azimio la zamani au tumia \"Pakua Word\".": "Saving failed — browser storage is full or blocked. Delete an old scheme of work or use \"Download Word\".",
"✓ Imehifadhiwa": "✓ Saved",
"Azimio limehifadhiwa kwenye kivinjari hiki ✓ (linapatikana chini ya ukurasa kwenye \"Maazimio Yaliyohifadhiwa\").": "The scheme of work has been saved in this browser ✓ (available at the bottom of the page under \"Saved Schemes of Work\").",
"Azimio lililohifadhiwa limefunguliwa.": "The saved scheme of work has been opened.",
"Andika au bandika alama kwenye sehemu ya kuingiza kwanza.": "Type or paste marks in the input area first.",
"Hakuna rekodi sahihi za kuhifadhi.": "There are no valid records to save.",
"Jaza angalau Swali na Chaguo A-D kabla ya kuhifadhi.": "Fill in at least the Question and Options A-D before saving.",
"Hakuna maswali kwenye benki kwa Darasa/Somo/Mada uliyochagua. Ongeza maswali kwanza hapo juu.": "There are no questions in the bank for the Class/Subject/Topic you selected. Add questions above first.",
"📚 Chagua mada kutoka mtaala rasmi (TIE 2023) — si lazima": "📚 Choose a topic from the official curriculum (TIE 2023) — optional",
"📚 Chagua mada kuu na mada ndogo kutoka mtaala rasmi (TIE 2023) — si lazima": "📚 Choose a main topic and sub-topic from the official curriculum (TIE 2023) — optional",
"Mada Kuu": "Main Topic",
"— Chagua mada kuu —": "— Choose main topic —",
"Futa uchaguzi": "Clear selection",
"Bado hakuna mtihani mzima uliohifadhiwa. Tengeneza mtihani kwa AI kisha bonyeza \"💾 Hifadhi kwenye Benki\".": "No full exam has been saved yet. Generate an exam with AI then press \"💾 Save to Bank\".",
"Hakuna maswali yaliyohifadhiwa bado kwa uchaguzi huu.": "No questions have been saved yet for this selection.",
"Andalio limetengenezwa kutoka mtaala wa TIE (bila AI wala mtandao). Bonyeza \"Hariri\" kufanya marekebisho, kisha \"Chapisha\" au \"Pakua Word\".": "The lesson plan has been generated from the TIE curriculum (without AI or internet). Press \"Edit\" to make changes, then \"Print\" or \"Download Word\".",
"Andalio limetengenezwa kwa mada uliyoandika (mada haikupatikana kwenye mtaala wa TIE wa darasa/somo hili, hivyo umahiri umeandikwa kwa ujumla). Hakiki na urekebishe kabla ya kutumia.": "The lesson plan has been generated for the topic you typed (the topic was not found in the TIE curriculum for this class/subject, so the competence is written in general terms). Review and adjust before using.",
"Madarasa yote": "All classes",
"Masomo yote": "All subjects",
"+ Template Mpya": "+ New Template",
"📂 Pakia Template Yangu": "📂 Upload My Template",
"Tengeneza Template ya Mfumo": "Generate System Template",
"Jina la Template": "Template Name",
"Darasa (kupendekeza masomo)": "Class (to suggest subjects)",
"Aina ya Template": "Template Type",
"Majina pekee": "Names only",
"Majina + masomo": "Names + subjects",
"Majina + masomo + nafasi za alama": "Names + subjects + mark spaces",
"Weka namba ya mwanafunzi / usajili (S/N)": "Include student number / registration (S/N)",
"Masomo (kwa aina zenye masomo)": "Subjects (for types with subjects)",
"Chagua zote": "Select all",
"Alama za juu kwa kila somo": "Maximum marks per subject",
"📷 Soma Majina kwa Picha": "📷 Read Names from a Picture",
"Piga picha ya orodha ya majina — yataongezwa kwenye kisanduku hiki, wewe utakagua kabla ya kutengeneza template.": "Take a picture of the list of names — they will be added to this box, and you will review before generating the template.",
"Tengeneza Template": "Generate Template",
"mfano: Darasa la 6A — Muhula wa 2": "e.g. Standard 6A — Term 2",
"Somo jingine (tenganisha kwa koma)": "Other subject (separate with commas)",
"Tafadhali jaza mada zilizofundishwa.": "Please fill in the topics taught.",
"Tafadhali jaza mada.": "Please fill in the topic.",
"Inatengeneza mtihani": "Generating exam",
"Inatengeneza": "Generating",
"Hitilafu ya kuonyesha mtihani.": "Error displaying the exam.",
"⚠️ Jibu la AI lilikatika na lilirekebishwa kiotomatiki — baadhi ya maswali au mwongozo wa majibu vinaweza kukosekana. Hakikisha, kisha bonyeza \"Tengeneza Mtihani\" tena kama inahitajika.": "⚠️ The AI response was cut off and was repaired automatically — some questions or parts of the answer key may be missing. Check it, then press \"Generate Exam\" again if needed.",
"⚠️ AI ilifika kikomo cha maneno — hakikisha maswali yote yapo; ikiwa yamepungua bonyeza \"Tengeneza Mtihani\" tena.": "⚠️ The AI reached its word limit — make sure all questions are present; if some are missing press \"Generate Exam\" again.",
"Tafadhali ruhusu dirisha ibukizi (pop-up) kwenye kivinjari ili kuchapisha.": "Please allow pop-ups in your browser in order to print.",
"Maktaba ya kutengeneza Word (.docx) haijapakia — hakikisha una mtandao kisha upakie ukurasa upya, au jaribu tena.": "The Word (.docx) library has not loaded — make sure you have internet, then reload the page or try again.",
"Maktaba ya kutengeneza Word (.docx) haijapakia — hakikisha una mtandao kisha jaribu tena.": "The Word (.docx) library has not loaded — make sure you have internet, then try again.",
"Maktaba ya kutengeneza Excel (.xlsx) haijapakia — hakikisha una mtandao kisha jaribu tena.": "The Excel (.xlsx) library has not loaded — make sure you have internet, then try again.",
"Tengeneza azimio kwanza.": "Generate the scheme of work first.",
"Tengeneza azimio kwanza kabla ya kuhifadhi.": "Generate the scheme of work first before saving.",
"Jina la mwanafunzi haliwezi kuwa tupu.": "The student name cannot be empty.",
"Tengeneza maudhui kwanza kabla ya kupakua.": "Generate the content first before downloading.",
"Tengeneza mtihani kwanza.": "Generate the exam first.",
"Hakuna data ya kupakua.": "There is no data to download.",
"Tengeneza tathmini kwanza kabla ya kupakua.": "Generate the assessment first before downloading.",
"Ingiza matokeo na ubonyeze \"Kokotoa Matokeo\" kabla ya kupakua ripoti.": "Enter results and press \"Calculate Results\" before downloading the report.",
"Tengeneza ratiba kamili kwanza kwa kubonyeza \"⚡ Tengeneza Ratiba Kamili\".": "Generate the full timetable first by pressing \"⚡ Generate Full Timetable\".",
"Imeshindikana kuhifadhi (huenda hifadhi ya kivinjari imejaa). Jaribu kupakua nakala ya zamani kwanza.": "Saving failed (browser storage may be full). Try downloading an old copy first.",
"Benki yako bado haina maswali.": "Your bank has no questions yet.",
"Tengeneza mtihani kwanza kabla ya kupakua.": "Generate the exam first before downloading.",
"Tengeneza mtihani kwanza kabla ya kuhifadhi kwenye benki.": "Generate the exam first before saving to the bank.",
"Tiki angalau swali moja kwanza.": "Tick at least one question first.",
"Hakuna kitu cha kuhifadhi nakala bado.": "There is nothing to back up yet.",
"📚 Orodha ya mada za mtaala rasmi (TIE 2023) bado haijaingizwa kwa \"— — —\". Andika mada mwenyewe kama kawaida.": "📚 The list of official curriculum topics (TIE 2023) has not yet been added for \"— — —\". Type the topics yourself as usual.",
"Shule na toleo likiwa lilelile, mtihani wa Hisabati hutoka uleule; shule au toleo tofauti hutoa mtihani tofauti. Masomo mengine hupata mwelekeo tofauti na hayarudii maswali ya mitihani ya karibuni uliyotengeneza kwenye kifaa hiki.": "With the same school and version, the Mathematics exam comes out the same; a different school or version gives a different exam. Other subjects get a different direction and do not repeat questions from the exams you recently generated on this device.",
"Muundo: Sehemu 1-7 (namba za kawaida), maswali ndani ya kila sehemu kwa Kirumi (i, ii, iii...), ikifuata mtindo wa NECTA.": "Format: Sections 1-7 (regular numbers), questions within each section in Roman numerals (i, ii, iii...), following the NECTA style.",
"Andika kipengele kimoja tu utakachofundisha katika kipindi hiki (mfano: Mahakama). Kipengele kingine (mfano: Polisi au Magereza) andika kipindi kingine, kisha utengeneze andalio lake tofauti.": "Write only one item you will teach in this period (e.g. The Courts). Write another item (e.g. The Police or Prisons) in another period, then generate its own separate lesson plan.",
"Andalio linatengenezwa ndani ya programu hii bila AI wala mtandao: mada ndogo ukiichagua kutoka mtaala wa TIE, umahiri unachukuliwa moja kwa moja kutoka mtaala; andalio linaandaliwa kwa kipengele kimoja ulichoandika kwenye kisanduku cha kipengele mahususi pekee. Muda wa hatua unagawanywa kulingana na muda wa somo. Hakiki na urekebishe kabla ya kutumia darasani.": "The lesson plan is generated inside this app without AI or internet: when you choose a sub-topic from the TIE curriculum, the competences are taken directly from the curriculum; the plan is prepared only for the one item you typed in the specific-item box. Stage times are divided according to the lesson duration. Review and adjust before using in class.",
"Jaza taarifa upande wa kushoto kisha bonyeza \"Tengeneza\" — fomu hapa chini itajazwa kiotomatiki. Sehemu zote pia zinaweza kuandikwa/kuhaririwa moja kwa moja.": "Fill in the details on the left then press \"Generate\" — the form below will be filled in automatically. All sections can also be typed in/edited directly.",
"Jaza tarehe kulingana na kalenda ya mwaka husika (Kufungua, Likizo fupi/Mid-term, Kufunga na idadi ya siku za masomo). Azimio litapangwa wiki kwa wiki kufuata kalenda hii, na jedwali hili litaonekana juu ya Azimio. Thamani za mwanzo ni kalenda ya 2027 ya mwalimu — zibadilishe kila mwaka.": "Fill in the dates according to the calendar of the relevant year (Opening, Short holiday/Mid-term, Closing and number of school days). The scheme of work will be arranged week by week following this calendar, and this table will appear above the Scheme of Work. The initial values are the teacher's 2027 calendar — change them every year.",
"Muhula wa 1 + wa 2 kwa pamoja (azimio moja linaloendelea) · wiki 41 (kufundisha 33, pamoja na wiki za mtihani na kufunga)": "Term 1 + Term 2 together (one continuous scheme) · 41 weeks (33 teaching, including exam and closing weeks)",
"Jaza taarifa hapo juu kisha bonyeza \"Tengeneza\" — jedwali moja litatengenezwa moja kwa moja kutoka mtaala rasmi wa TIE (haihitaji intaneti).": "Fill in the details above then press \"Generate\" — a single table will be generated directly from the official TIE curriculum (no internet needed).",
"Muundo unafuata fomu rasmi ya Azimio la Kazi yenye vipengele 12: Umahiri Mkuu, Umahiri Mahususi, Shughuli za Ufundishaji, Shughuli za Ujifunzaji, Mwezi, Wiki, Vipindi, Mbinu, Zana za Kufundishia, Zana za Upimaji, Rejea na Maoni. Wiki hupangwa kufuata kalenda ya mihula (Mid-term huingizwa yenyewe). Darasa la 6 na la 7 linaishia Agosti wiki ya 2, Darasa la 4 Septemba wiki ya 2 (kisha maandalizi ya mtihani wa taifa). Kila muhula: wiki moja kabla ya kufunga ni ya Mtihani (mwalimu hujaza tarehe), na wiki ya mwisho ni ya Kufunga. Pia, wiki moja kabla ya kufunga nusu muhula (Machi na Septemba) ni ya Mtihani wa Nusu Muhula, na wiki ya mwisho kabla ya likizo fupi ni ya Kufunga tu (hakuna mada wala shughuli nyingine).": "The format follows the official Scheme of Work form with 12 elements: Main Competence, Specific Competence, Teaching Activities, Learning Activities, Month, Week, Periods, Methods, Teaching Resources, Assessment Tools, References and Remarks. Weeks are arranged following the term calendar (Mid-term is inserted automatically). Standard 6 and 7 end in the 2nd week of August, Standard 4 in the 2nd week of September (then preparation for the national exam). In each term: the week before closing is an Exam week (the teacher fills in the dates), and the last week is Closing. Also, the week before the half-term closing (March and September) is Half-term Exam week, and the last week before the short holiday is Closing only (no topics or other activities).",
"Yanahifadhiwa kwenye kivinjari cha kifaa hiki tu. Ukifuta data ya kivinjari au ukibadili simu yatapotea — pakua Word kama nakala ya ziada.": "They are saved only in this device's browser. If you clear browser data or change phones they will be lost — download Word as an extra copy.",
"Ongeza, badilisha au futa mapumziko kadri shule yako inavyohitaji — hakuna idadi wala nafasi maalum iliyowekwa. Mfano: mapumziko baada ya kipindi cha 3, mengine baada ya kipindi cha 6, n.k.": "Add, change or delete breaks as your school needs — no specific number or position is fixed.",
"Muda hapa chini unahesabiwa kiotomatiki kutoka mipangilio hapo juu. Kama shule yako ina muda tofauti kwa kipindi fulani, badilisha moja kwa moja hapa — vipindi vinavyofuata vitasogea kulingana na mabadiliko yako.": "The times below are calculated automatically from the settings above. If your school has a different time for a particular period, change it directly here — the following periods will shift according to your change.",
"Rekebisha idadi ya vipindi vya wiki kwa kila somo la darasa hili. Kwa Darasa la 3–7, andika jina la mwalimu (kamili au herufi za mwanzo) — mfumo utatengeneza herufi za mwanzo (mfano \"Asha Salum\" → A.S) kiotomatiki kwenye jedwali la ratiba.": "Adjust the number of periods per week for each subject of this class. For Standard 3–7, enter the teacher's name (full or initials) — the system will automatically create the initials (e.g. \"Asha Salum\" → A.S) in the timetable.",
"Andika shughuli ya siku hiyo (mfano: Usafi, Michezo, Elimu ya Kujitegemea, Klabu za Masomo). Kama shughuli inabadilika kwa juma (mfano Juma la 3 na 4 ni Usafi, Juma la 5 ni Michezo), andika hivyo hivyo kwenye kisanduku husika — ratiba bado haijapangi mzunguko huu kiotomatiki.": "Write the activity for that day (e.g. Cleaning, Sports, Self-Reliance Education, Subject Clubs). If the activity changes by week (e.g. Weeks 3 and 4 are Cleaning, Week 5 is Sports), write it exactly like that in the relevant box — the timetable does not yet arrange this rotation automatically.",
"Mfumo utapanga vipindi kwa kuzingatia: masomo magumu (Hisabati, English/Kiingereza, Sayansi) asubuhi inapowezekana, kuepuka kurudia somo moja mfululizo bila sababu, kusambaza vipindi vya kila somo katika siku tofauti za wiki, kisha kuhakiki mgongano wa mwalimu/darasa/kipindi.": "The system will arrange periods by taking into account: difficult subjects (Mathematics, English, Science) in the morning where possible, avoiding repeating the same subject consecutively without reason, spreading each subject's periods across different days of the week, then checking for teacher/class/period clashes.",
"Baada ya kubofya \"Tengeneza Ratiba Kamili\" hapo juu, chagua somo ili kuona ratiba yake pekee kwa madarasa yote.": "After clicking \"Generate Full Timetable\" above, choose a subject to see only its timetable for all classes.",
"Ongeza, badilisha au futa mapumziko kadri shule yako inavyohitaji — hakuna idadi wala nafasi maalum iliyowekwa.": "Add, change or delete breaks as your school needs — no specific number or position is fixed.",
"Muda hapa chini unahesabiwa kiotomatiki kutoka mipangilio hapo juu. Kama shule yako ina muda tofauti kwa kipindi fulani, badilisha moja kwa moja hapa.": "The times below are calculated automatically from the settings above. If your school has a different time for a particular period, change it directly here.",
"Rekebisha idadi ya vipindi vya wiki kwa kila somo la kidato hiki, na andika jina la mwalimu (kamili au herufi za mwanzo) — mfumo utatengeneza herufi za mwanzo (mfano \"Asha Salum\" → A.S) kiotomatiki kwenye jedwali la ratiba.": "Adjust the number of periods per week for each subject of this form, and enter the teacher's name (full or initials) — the system will automatically create the initials (e.g. \"Asha Salum\" → A.S) in the timetable.",
"Andika shughuli ya siku hiyo (mfano: Usafi, Michezo, Klabu za Masomo, Mafunzo). Kama shughuli inabadilika kwa juma, andika hivyo hivyo kwenye kisanduku husika — ratiba bado haijapangi mzunguko huu kiotomatiki.": "Write the activity for that day (e.g. Cleaning, Sports, Subject Clubs, Training). If the activity changes by week, write it exactly like that in the relevant box — the timetable does not yet arrange this rotation automatically.",
"Mfumo utapanga vipindi kwa kuzingatia: masomo magumu asubuhi inapowezekana, kuepuka kurudia somo moja mfululizo bila sababu, kusambaza vipindi vya kila somo katika siku tofauti za wiki, kisha kuhakiki mgongano wa somo/kipindi.": "The system will arrange periods by taking into account: difficult subjects in the morning where possible, avoiding repeating the same subject consecutively without reason, spreading each subject's periods across different days of the week, then checking for subject/period clashes.",
"Baada ya kubofya \"Tengeneza Ratiba Kamili\" hapo juu, chagua somo ili kuona ratiba yake pekee kwa madarasa/vidato vyote.": "After clicking \"Generate Full Timetable\" above, choose a subject to see only its timetable for all classes/forms.",
"Kitufe hiki kinahifadhi tu mpangilio wa muda na masomo. Bofya \"Tengeneza Ratiba Kamili\" kwenye kichupo cha Msingi au Sekondari hapo juu ili kutengeneza ratiba yenyewe.": "This button only saves the time arrangement and subjects. Click \"Generate Full Timetable\" on the Primary or Secondary tab above to generate the timetable itself.",
"🔧 Huu ni mfano wa muonekano (UI mockup) kwa ajili ya kipengele kinachokuja mbeleni — bado hakifanyi kazi kikamilifu. Upakuaji wa Excel (.xlsx) utaongezwa hapa mara kipengele hiki kitakapokamilika na kuwa na data halisi ya kupakua.": "🔧 This is a UI mockup for a feature coming later — it does not fully work yet. Excel (.xlsx) download will be added here once this feature is complete and has real data to download.",
"Ingiza matokeo kwenye kichupo cha \"Ingiza Matokeo\" kisha ubonyeze \"Kokotoa Matokeo\" ili ripoti ionekane hapa.": "Enter results in the \"Enter Results\" tab then press \"Calculate Results\" for the report to appear here.",
"Maswali yanahifadhiwa kwenye kivinjari chako pekee (hakuna intaneti, hakuna AI) — kama JSON. Unaweza kupakua nakala (backup) wakati wowote.": "Questions are saved only in your browser (no internet, no AI) — as JSON. You can download a backup at any time.",
"Weka maswali yako mwenyewe, ya shule au wilaya — si ya kunakili kutoka tovuti nyingine (haki miliki). Chaguo E si lazima; acha wazi kama swali lina A-D tu.": "Enter your own questions, from your school or district — not copied from other websites (copyright). Option E is optional; leave it blank if the question has A-D only.",
"Muhula": "Term",
"Lugha ya kufundishia / Medium of instruction": "Medium of instruction",
"Sinkamba AI — Msaidizi wa Kidijitali": "Sinkamba AI — Digital Assistant",
"Uliza chochote kuhusu kutumia mfumo; nitakuelekeza hatua kwa hatua na kukupeleka kwenye kipengele unachotaka.": "Ask anything about using the system; I will guide you step by step and take you to the feature you want.",
"Stadi za Kazi": "Vocational Skills",
"Mapumziko ya Chakula": "Lunch Break",
"Jina _Somo Alama": "Name _Subject Mark",
"AU kwa makundi: andika": "OR in groups: write",
"Somo;": "Subject;",
"kisha chini yake": "then below it",
"Jina Alama": "Name Mark",
"kila mstari": "each line",
"Jina la mwanafunzi halihitaji kuwepo kwenye database. Mfumo hutengeneza mwanafunzi mara jina linapoonekana kwa mara ya kwanza, na jina lile lile likirudi kwenye somo": "The student's name does not need to exist in the database. The system creates the student when the name first appears, and when the same name comes back under a",
"lingine": "different",
"huongeza alama kwenye masomo yake. Jina likirudi kwenye": "subject, the mark is added to that student's subjects. If the name comes back under the",
"somo lilelile": "same subject",
"(au S/N tofauti), mfumo unaliweka kama mwanafunzi mwingine mwenye jina sawa na kukuuliza uthibitishe — haufuti wala kuunganisha kimyakimya. Unaweza kuandika S/N ya karatasi kwa": "(or a different S/N), the system treats it as another student with the same name and asks you to confirm — it never deletes or merges silently. You can write the paper's S/N using",
"#5 Jina _Somo Alama": "#5 Name _Subject Mark",
"[Toleo v25 — kisanduku kikubwa chenye urefu thabiti; maandishi yanapanda juu ndani yake + mpangilio wa makundi]": "[Version v25 — a large box with a fixed height; text scrolls up inside it + grouped layout]",
"Namba ya mwanzo (1. 2. 3.) ni hiari. Katika mpangilio wa makundi, jina la somo huishia na": "A leading number (1. 2. 3.) is optional. In the grouped layout, the subject name ends with",
"(au": "(or",
") na linatumika kwa mistari yote inayofuata hadi somo jingine; mstari wenye": ") and applies to all following lines until another subject; a line containing",
"_Somo": "_Subject",
"ndani yake hubaki kama ulivyo.": "inside it stays as it is.",
"Kiswahili; ADABETH SHEUSI 50 MUSA BILAURI 70 Joyce minaz 70 M/jamii; Ayubu kamwela 80 ADABETH SHEUSI 70 (au mpangilio wa zamani: Maiko Chaote _Hisabati 80)": "Kiswahili;\nADABETH SHEUSI 50\nMUSA BILAURI 70\nJoyce minaz 70\nM/jamii;\nAyubu kamwela 80\nADABETH SHEUSI 70\n\n(or the old layout: Maiko Chaote _Hisabati 80)"
};
  var PATS = [["^Samahani, imeshindikana\\. Jaribu tena\\. \\((.*)\\)$", "Sorry, it failed. Please try again. ($1)"], ["^Samahani, imeshindikana kutengeneza mtihani \\((.*)\\)\\. Jaribu tena\\.$", "Sorry, the exam could not be generated ($1). Please try again."], ["^Chanzo: (.*) — (.*), (.*) \\(vipindi (.*) kwa wiki\\)\\. Kuchagua hapa kunajaza kisanduku cha mada chini yake; unaweza kukihariri baadaye\\.$", "Source: $1 — $2, $3 ($4 periods per week). Selecting here fills the topic box below; you can edit it later."], ["^(\\d+) kati ya (\\d+)$", "$1 of $2"], ["^Kipindi (\\d+)$", "Period $1"], ["^Samahani, imeshindikana kutengeneza andalio\\. \\((.*)\\)$", "Sorry, the lesson plan could not be generated. ($1)"], ["^Andalio la \"(.*)\" limehifadhiwa kama kazi yake peke yake\\. Linapatikana chini ya \"Maandalio yaliyohifadhiwa\"\\.$", "Lesson plan \"$1\" has been saved as its own work. It is available under \"Saved lesson plans\"."], ["^Andalio la \"(.*)\" limefunguliwa\\. Unaweza kulihariri, kulichapisha au kupakua Word\\.$", "Lesson plan \"$1\" has been opened. You can edit it, print it or download Word."], ["^📁 Maandalio yaliyohifadhiwa \\((\\d+)\\)$", "📁 Saved lesson plans ($1)"], ["^Hitilafu: (.*)$", "Error: $1"], ["^Jibu sahihi ulilochagua \\((.*)\\) halina maandishi kwenye chaguo husika\\.$", "The correct answer you selected ($1) has no text in the corresponding option."], ["^✓ Swali limehifadhiwa\\. Jumla kwenye benki: (\\d+)\\.$", "✓ Question saved. Total in bank: $1."], ["^✓ Mtihani wa maswali (\\d+) umetengenezwa \\(kutoka (\\d+) yaliyopo\\), moja kwa moja kwenye kivinjari chako, bila intaneti\\.(?: Ulitaka (\\d+) lakini benki ina (\\d+) tu kwa uchaguzi huu\\.)?$", "✓ An exam of $1 questions has been generated (from $2 available), directly in your browser, without internet.@@ You wanted $3 but the bank has only $4 for this selection."], ["^Imeshindwa kufungua: (.*)$", "Failed to open: $1"], ["^Faili halisomeki: (.*)$", "The file cannot be read: $1"], ["^✓ Mitihani (\\d+) imerejeshwa(?:, (\\d+) imeruka \\(ipo tayari au si sahihi\\))?(?:, michoro (\\d+))?\\.$", "✓ $1 exams restored@@, $2 skipped (already exist or invalid)@@@@, $3 drawings@@."], ["^Kadirio la kurasa: (.*) \\((.*), Mlalo\\)$", "Estimated pages: $1 ($2, Landscape)"], ["^Kadirio la kurasa: (.*) \\((.*), Wima\\)$", "Estimated pages: $1 ($2, Portrait)"], ["^— mwisho wa ukurasa (\\d+) —$", "— end of page $1 —"], ["^Alama ya (.*) si namba sahihi\\.$", "The mark for $1 is not a valid number."], ["^Alama ya (.*) lazima iwe kati ya 0 na (.*)\\.$", "The mark for $1 must be between 0 and $2."], ["^Zimeongezwa maswali (\\d+) kwenye benki yako\\.$", "$1 questions have been added to your bank."], ["^Samahani, imeshindikana kutengeneza faili la Word\\. \\((.*)\\)$", "Sorry, the Word file could not be generated. ($1)"], ["^Samahani, imeshindikana kutengeneza faili la Excel\\. \\((.*)\\)$", "Sorry, the Excel file could not be generated. ($1)"], ["^Kava haikuweza kuundwa \\((.*)\\)\\. Azimio litapakuliwa bila kava\\.$", "The cover could not be created ($1). The scheme of work will be downloaded without a cover."], ["^Imeshindwa kuhifadhi mtihani: (.*)\\n\\(Huenda hifadhi ya kifaa imejaa\\. Pakua nakala ya benki kisha futa mitihani isiyohitajika\\.\\)$", "Failed to save the exam: $1\n(Device storage may be full. Download a copy of the bank, then delete exams you do not need.)"], ["^✓ Maswali (\\d+) yameongezwa kama SEHEMU (.*) kwenye mtihani unaoandaliwa\\. Mtihani uliohifadhiwa haujaguswa\\.$", "✓ $1 questions have been added as SECTION $2 to the exam being prepared. The saved exam was not touched."], ["^Kuchapisha kumeshindikana: (.*)\\. Tumia \"⬇️ HTML \\(offline\\)\" kisha ufungue na uchapishe\\.$", "Printing failed: $1. Use \"⬇️ HTML (offline)\" then open and print it."], ["^Haiwezekani: mwalimu (.*) tayari anafundisha darasa la (.*) siku ya (.*), Kipindi (.*)\\. Chagua somo au mwalimu mwingine\\.$", "Not possible: teacher $1 already teaches class $2 on $3, Period $4. Choose another subject or teacher."]].map(function(p){ return [new RegExp(p[0]), p[1]]; });
  var PAPER = {
"Andalio la Somo (Teacher's Lesson Plan)": "Teacher's Lesson Plan",
"Jina la Shule / Name of School": "Name of School",
"Jina la Mwalimu / Teacher's Name": "Teacher's Name",
"Darasa / Class": "Class",
"Tarehe / Date": "Date",
"Muda / Time": "Time",
"Somo / Subject": "Subject",
"Idadi ya Wanafunzi / Number of Children / Puplis": "Number of Pupils",
"Waliosajiliwa / Registared": "Registered",
"Waliohudhuria / Present": "Present",
"Wasichana / Girls": "Girls",
"Wavulana / Boys": "Boys",
"Jumla/Total": "Total",
"Umahiri Mkuu / Main Competence:": "Main Competence:",
"Umahiri Mahususi / Specific Competence:": "Specific Competence:",
"Shughuli Kuu / Main activity:": "Main Activity:",
"Shughuli Mahususi / Specific activity:": "Specific Activity:",
"Zana za Ufundishaji na Ujifunzaji / Teaching and Learning Resources:": "Teaching and Learning Resources:",
"Rejea / References:": "References:",
"itajazwa baada ya kutengeneza andalio...": "will be filled in after generating the lesson plan...",
"Mchakato wa Ufundishaji na Ujifunzaji / Teaching and Learning Process": "Teaching and Learning Process",
"Hatua": "Stages",
"(Stages)": "",
"Muda": "Time",
"(Time)": "",
"Shughuli za Ufundishaji": "Teaching Activities",
"(Teaching Activities)": "",
"Shughuli za Ujifunzaji": "Learning Activities",
"Vigezo vya Upimaji": "Assessment Criteria",
"(Assessment Criteria)": "",
"Maoni / Remarks": "Remarks"
};      // lebo za kudumu za karatasi ya Andalio (#an_paper) — maandishi kamili tu
  var MICHORO = {
"Maelekezo ya mchoro, mf: Chora mraba wenye kila upande wa sentimita 5. / Chora duara lenye kipenyo cha sentimita 8. / Chora pembetatu yenye msingi sentimita 6 na kimo sentimita 4.": "Drawing instructions, e.g.: Draw a square with each side 5 centimetres. / Draw a circle with a diameter of 8 centimetres. / Draw a triangle with a base of 6 centimetres and a height of 4 centimetres.",
"✨ Chora Kiotomatiki": "✨ Draw Automatically",
"Uwanja": "Canvas",
"⤢ Panua Uwanja": "⤢ Expand Canvas",
"✋ Sogeza": "✋ Pan",
"☝ Chagua": "☝ Select",
"☝️ Chagua": "☝️ Select",
"Punguza mwonekano": "Zoom out",
"Kuza mwonekano": "Zoom in",
"Rudi kwenye mwonekano wa kawaida": "Reset view",
"Ongeza nafasi chini": "Add space below",
"⬍ Ongeza urefu": "⬍ Increase height",
"Ongeza nafasi kulia": "Add space on the right",
"⬌ Ongeza upana": "⬌ Increase width",
"▲ Ficha zana": "▲ Hide tools",
"▼ Onyesha zana": "▼ Show tools",
"Umbo": "Shape",
"▭ Mstatili": "▭ Rectangle",
"◻ Mraba": "◻ Square",
"◯ Mduara": "◯ Circle",
"⬭ Duaradufu": "⬭ Ellipse",
"△ Pembetatu": "△ Triangle",
"⬠ Poligoni": "⬠ Polygon",
"✎ Poligoni huru": "✎ Free polygon",
"✔ Maliza": "✔ Finish",
"Mistari": "Lines",
"╱ Mstari": "╱ Line",
"➝ Mshale": "➝ Arrow",
"∠ Pembe": "∠ Angle",
"✏️ Kalamu": "✏️ Pen",
"〰 Mto": "〰 River",
"🛣 Barabara": "🛣 Road",
"↔ Kipimo": "↔ Measurement",
"Maandishi": "Text",
"🔤 Maandishi": "🔤 Text",
"🏷 Lebo + mstari": "🏷 Label + line",
"▭ Kisanduku": "▭ Box",
"◇ Uamuzi": "◇ Decision",
"⬬ Mwanzo/Mwisho": "⬬ Start/End",
"Alama": "Symbols",
"Dira (K, KS, M, MG)": "Compass (N, S, E, W)",
"Mshale wa Kaskazini": "North arrow",
"Gridi ya latitudo/longitudo": "Latitude/longitude grid",
"Gridi ya koordinati (x,y)": "Coordinate grid (x,y)",
"Mlima": "Mountain",
"Mji": "Town",
"Kijiji": "Village",
"Shule": "School",
"Hospitali": "Hospital",
"Alama ya mahali": "Location marker",
"Ziwa": "Lake",
"Bika (beaker)": "Beaker",
"Chupa ya koniko": "Conical flask",
"Mrija wa majaribio": "Test tube",
"Kipimajoto": "Thermometer",
"📍 Weka alama": "📍 Place symbol",
"Picha": "Pictures",
"🖼️ Ingiza Picha kutoka Gallery": "🖼️ Insert Picture from Gallery",
"✂ Kata": "✂ Crop",
"↺ Rudisha ukataji": "↺ Reset crop",
"Rangi/Unene": "Colour/Thickness",
"Mstari": "Line",
"Jaza": "Fill",
"Unene": "Thickness",
"Kitone": "Dashed",
"Herufi": "Font size",
"Pande": "Sides",
"Hariri": "Edit",
"↶ Tendua": "↶ Undo",
"↷ Rudia": "↷ Redo",
"＋ Kubwa": "＋ Larger",
"－ Ndogo": "－ Smaller",
"✎ Hariri maandishi": "✎ Edit text",
"⧉ Nakili": "⧉ Duplicate",
"⬆ Mbele": "⬆ Bring forward",
"⬇ Nyuma": "⬇ Send backward",
"🗑 Futa": "🗑 Delete",
"🧹 Futa Yote": "🧹 Clear All",
"Karatasi": "Paper",
"Mlalo 800×600": "Landscape 800×600",
"Mlalo mpana 800×400": "Wide landscape 800×400",
"Mraba 600×600": "Square 600×600",
"Wima 600×800": "Portrait 600×800",
"Wima mrefu 800×1200": "Tall portrait 800×1200",
"Mlalo mkubwa 1200×800": "Large landscape 1200×800",
"Wima kubwa 1000×1400": "Large portrait 1000×1400",
"Mraba mkubwa 1200×1200": "Large square 1200×1200",
"Mrefu sana 800×1800": "Very tall 800×1800",
"Gridi": "Grid",
"Namba": "Numbers",
"Nata kwenye gridi": "Snap to grid",
"Pikseli ngapi ni sentimita 1 kwa mistari ya kipimo": "How many pixels equal 1 centimetre for measurement lines",
"px kwa cm": "px per cm",
"Faili": "File",
"Jina la mchoro": "Drawing name",
"Aina ya mchoro": "Drawing type",
"Aina: —": "Type: —",
"Jiometria": "Geometry",
"Hisabati": "Mathematics",
"Sayansi na viumbe": "Science and living things",
"Ramani / Jiografia": "Maps / Geography",
"Vifaa na mashine": "Tools and machines",
"Picha zangu (Gallery)": "My pictures (Gallery)",
"Nyingine": "Other",
"💾 Hifadhi kama Mpya": "💾 Save as New",
"📄 Mpya": "📄 New",
"✔ Tumia kwenye mtihani": "✔ Use in exam",
"Ramani za kufundishia ni michoro rahisi unayochora mwenyewe; mfumo huu hauna data ya ramani sahihi za maeneo yote.": "Teaching maps are simple drawings you draw yourself; this system does not have accurate map data for all places.",
"Maktaba ya Michoro na Picha Zangu": "My Drawings and Pictures Library",
"🔍 Tafuta kwa jina": "🔍 Search by name",
"Zote": "All",
"🖼️ Zenye picha": "🖼️ With pictures",
"✏️ Zilizochorwa tu": "✏️ Drawn only",
"⬇️ Nakala rudufu (.json)": "⬇️ Backup (.json)",
"📌 Michoro na picha huhifadhiwa": "📌 Drawings and pictures are stored",
"ndani ya kivinjari cha kifaa hiki tu": "inside this device's browser only",
"(hakuna seva). Ukifuta data ya kivinjari, ukibadili simu au kivinjari, vitapotea. Bonyeza \"Nakala rudufu\" mara kwa mara na uhifadhi faili hilo mahali salama (mf. WhatsApp, Drive au kompyuta).": "(no server). If you clear browser data, or change your phone or browser, they will be lost. Press \"Backup\" regularly and keep the file somewhere safe (e.g. WhatsApp, Drive or a computer).",
"Mfumo huu hauthibitishi usahihi wa kisayansi au wa kijiografia wa ramani na michoro — mwalimu athibitishe kabla ya kuitumia kwenye mtihani.": "This system does not verify the scientific or geographic accuracy of maps and drawings — the teacher should verify them before using them in an exam."
};  // zana za Michoro (#view-michoro)

  var SCOPE = '#view-dashboard, #pageTitle, #backBtn, #fbBar, .topbar .eyebrow, #view-mitihani, #view-marking, #view-andalio, #view-azimio, #view-tathmini, #view-ratiba, #view-hub, #view-benki, #view-michoro';
  var SKIP = '#an_paper, .output-body';
  var OUTUI = '.placeholder, .loading, .error-box, .mt-warn';
  var ATTRS = ['placeholder', 'title'];
  var SW_HINT = /\b(ya|wa|kwa|na|la|za|hii|huu|hapa|chini|juu|bonyeza|chagua|andika|jina|mwalimu|somo|darasa|mada|alama|shule|tengeneza|hifadhi|pakua|ingiza|futa|hariri|mfano|kisha|bila|mtihani|maswali|swali|jibu|ongeza|ondoa|rudi|tafuta|nakili|chapisha)\b/i;

  var txt = new Map(), opt = new Map(), atr = new Map(), obs = null, wasActive = false, lastSig = '';

  function has(o, k){ return Object.prototype.hasOwnProperty.call(o, k); }
  function norm(x){ return String(x).replace(/\s+/g, ' ').trim(); }
  function medium(){ try{ return (window.MsEM && window.MsEM.medium) ? window.MsEM.medium() : 'sw'; }catch(e){ return 'sw'; } }
  function active(){
    try{
      if(window.MS_EM_DISABLED === true || !window.MS_EM_DATA) return false;
      return (typeof currentNgazi !== 'undefined') && currentNgazi === 'msingi' && medium() === 'en';
    }catch(e){ return false; }
  }

  function sub(x){   // vipande vya data ndani ya ujumbe
    var S = (window.MS_EM_DATA && window.MS_EM_DATA.subjects) || {};
    var RN = { I:1, II:2, III:3, IV:4, V:5, VI:6, VII:7 };
    return String(x).replace(/Darasa la ([IV]+)(?:\s*[–-]\s*([IV]+))?/g, function(_, a, b){ return 'Standard ' + (RN[a] || a) + (b ? '–' + (RN[b] || b) : ''); })
      .replace(/Darasa la ([1-7])/g, 'Standard $1').replace(/Darasa la Awali/g, 'Pre-Primary')
      .replace(/Muhtasari wa TIE 2023/g, 'TIE 2023 Summary').replace(/vipindi vya dakika (\d+)/g, '$1-minute periods')
      .replace(/Historia ya Tanzania na Maadili/g, 'History and Ethics')
      .replace(/\b(Hisabati|Sayansi na Teknolojia|Maarifa ya Jamii|Uraia na Maadili|Jiografia na Mazingira|Sanaa na Michezo|Afya na Mazingira)\b/g, function(m){ return S[m] || m; });
  }
  function fill(tpl, m){
    var segs = tpl.split('@@'), out = '';
    for(var i = 0; i < segs.length; i++){
      var s = segs[i], refs = s.match(/\$(\d)/g), ok = true;
      if(i > 0 && refs){ for(var j = 0; j < refs.length; j++){ if(m[+refs[j].charAt(1)] === undefined){ ok = false; break; } } }
      if(ok) out += s.replace(/\$(\d)/g, function(_, n){ return m[+n] === undefined ? '' : sub(m[+n]); });
    }
    return out;
  }
  function trStr(raw, el){
    var k = norm(raw); if(!k) return null;
    if(el && el.closest){
      if(el.closest('#an_paper')) return has(PAPER, k) ? PAPER[k] : null;
      if(el.closest('#view-michoro') && has(MICHORO, k)) return MICHORO[k];
    }
    if(has(DICT, k)) return DICT[k];
    for(var i = 0; i < PATS.length; i++){ var m = PATS[i][0].exec(String(raw).trim()); if(m) return fill(PATS[i][1], m); }
    var D = window.MS_EM_DATA || {};
    if(D.subjects && has(D.subjects, k) && !(D.keep && D.keep.some(function(x){ return String(x).toLowerCase() === k.toLowerCase(); }))) return D.subjects[k];
    return null;
  }
  function inScope(el){
    if(!el || !el.closest) return false;
    if(!el.closest(SCOPE)) return false;
    if(el.closest(SKIP) && !el.closest(OUTUI) && !el.closest('#an_paper')) return false;
    return true;
  }
  function optLabel(base, el){
    var k = norm(base), m, D = window.MS_EM_DATA || {};
    if((m = /^Darasa la ([1-7])$/.exec(k))) return 'Standard ' + m[1];
    if(k === 'Darasa la Awali') return 'Pre-Primary';
    if(D.keep && D.keep.some(function(x){ return String(x).toLowerCase() === k.toLowerCase(); })) return null;
    var t = trStr(base, el); if(t !== null) return t;
    if(D.subjects && has(D.subjects, k)) return D.subjects[k];
    return null;
  }
  function doOption(o){
    var rec = opt.has(o) ? opt.get(o) : null, base = rec !== null ? rec : o.text;
    var lab = optLabel(base, o); if(lab === null) return;
    if(rec === null){ if(!o.hasAttribute('value')) o.setAttribute('value', norm(base)); opt.set(o, base); }
    o.text = lab;
  }
  function doText(n, inWalk){
    var par = n.parentElement; if(!par) return;
    var tag = par.tagName;
    if(tag === 'OPTION'){ if(!inWalk && (inScope(par.parentElement) || inScope(par))) doOption(par); return; }
    if(tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    if(!inScope(par)) return;
    var cur = n.nodeValue, rec = txt.get(n);
    if(rec && cur !== rec.t){ rec = null; txt.delete(n); }
    var tr = trStr(rec ? rec.o : cur, par); if(tr === null) return;
    var base = rec ? rec.o : cur;
    tr = (/^\s/.test(base) && tr ? ' ' : '') + tr + (/\s$/.test(base) && tr ? ' ' : '');
    if(!rec) txt.set(n, { o: cur, t: tr });
    n.nodeValue = tr;
  }
  function doAttr(el){
    if(!inScope(el)) return;
    var cur = atr.get(el) || {};
    for(var i = 0; i < ATTRS.length; i++){
      var a = ATTRS[i]; if(!el.hasAttribute(a)) continue;
      var val = el.getAttribute(a), rec = cur[a];
      if(rec && val !== rec.t){ rec = null; delete cur[a]; }
      var tr = trStr(rec ? rec.o : val, el); if(tr === null) continue;
      if(!rec) cur[a] = { o: val, t: tr };
      el.setAttribute(a, tr);
    }
    atr.set(el, cur);
  }
  function walk(root){
    if(!root) return;
    if(root.nodeType === 3){ doText(root, false); return; }
    if(root.nodeType !== 1) return;
    if(root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    doAttr(root);
    var tw = document.createTreeWalker(root, 4 /*SHOW_TEXT*/ | 1 /*SHOW_ELEMENT*/, null), n;
    var opts = [];
    while((n = tw.nextNode())){
      if(n.nodeType === 3) doText(n, true);
      else { doAttr(n); if(n.tagName === 'OPTION' && (inScope(n.parentElement) || inScope(n))) opts.push(n); }
    }
    if(root.tagName === 'OPTION' && inScope(root)) opts.push(root);
    opts.forEach(doOption);
  }
  function restore(){
    try{
      txt.forEach(function(rec, n){ try{ if(n.nodeValue === rec.t) n.nodeValue = rec.o; }catch(e){} });
      opt.forEach(function(base, o){ try{ o.text = base; }catch(e){} });
      atr.forEach(function(cur, el){ Object.keys(cur).forEach(function(a){ try{ if(el.getAttribute(a) === cur[a].t) el.setAttribute(a, cur[a].o); }catch(e){} }); });
    }finally{ txt.clear(); opt.clear(); atr.clear(); }
  }
  function observe(){
    if(!obs || !document.body) return;
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function onMut(list){
    if(!active()) return;
    obs.disconnect();
    try{
      for(var i = 0; i < list.length; i++){
        var r = list[i];
        if(r.type === 'characterData') doText(r.target, false);
        else if(r.type === 'attributes') doAttr(r.target);
        else { for(var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]); }
      }
    }finally{ observe(); }
  }
  function apply(){
    if(obs) obs.disconnect();
    try{
      if(active()){ walk(document.body); wasActive = true; }
      else if(wasActive){ restore(); wasActive = false; }
    }finally{ observe(); }
  }
  function check(){
    var sig = (active() ? 'en' : 'off') + '|' + (typeof currentNgazi !== 'undefined' ? currentNgazi : '');
    if(sig !== lastSig){ lastSig = sig; apply(); }
  }

  // alert(): ujumbe unatafsiriwa tu English Medium + Msingi (Sekondari ina wrapper yake; hii inafunika juu yake)
  var _alert = window.alert;
  window.alert = function(m){
    try{ if(active() && typeof m === 'string'){ var t = trStr(m, null); if(t !== null) m = t; } }catch(e){}
    return _alert.call(window, m);
  };

  // Ripoti ya maandishi yaliyobaki Kiswahili (kwa ukaguzi): MsEMUI.missing()
  function missing(){
    var out = {}, scope = document.querySelectorAll(SCOPE);
    Array.prototype.forEach.call(scope, function(root){
      var tw = document.createTreeWalker(root, 4 | 1, null), n;
      while((n = tw.nextNode())){
        if(n.nodeType === 3){
          var p = n.parentElement; if(!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || !inScope(p)) continue;
          var t = norm(n.nodeValue); if(t && SW_HINT.test(t) && !(p.closest('#an_paper') && !has(PAPER, t))) out[t.slice(0, 140)] = (p.id || p.tagName);
        } else {
          ATTRS.forEach(function(a){ var v = n.getAttribute && n.getAttribute(a); if(v && SW_HINT.test(v) && inScope(n)) out[norm(v).slice(0, 140)] = (n.id || n.tagName) + '@' + a; });
        }
      }
    });
    return out;
  }

  window.MsEMUI = { active: active, tr: function(s){ return trStr(s, null); }, optLabel: function(s){ return optLabel(s, null); }, apply: apply, missing: missing };

  function mount(){
    if(typeof MutationObserver === 'undefined') return;
    obs = new MutationObserver(onMut);
    check();
    document.addEventListener('change', function(){ setTimeout(check, 0); }, true);
    setInterval(check, 700);   // medium na ngazi vinaweza kubadilika bila tukio la 'change'
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
