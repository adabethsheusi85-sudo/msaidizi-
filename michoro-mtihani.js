/* michoro-mtihani.js (majaribio): mada ikilingana, swali la mwisho linakuwa la mchoro; mchoro unakaa chini ya swali. Bila AI. */
(function(){
'use strict';
var D = {
 janga_volkano:{re:/volkano (kulipuka|ulipuka)|mlipuko wa volkano/i, neno:'mlipuko wa volkano', nini:'Mlipuko wa volkano'},
 janga_maporomoko:{re:/maporomoko ya ardhi/i, neno:'maporomoko ya ardhi', nini:'Maporomoko ya ardhi'},
 janga_mafuriko:{re:/mafuriko/i, neno:'mafuriko', nini:'Mafuriko'},
 janga_moto:{re:/moto (wa )?(msitu|porini)/i, neno:'moto wa msituni', nini:'Moto wa msituni'},
 janga_tsunami:{re:/tsunami/i, neno:'tsunami', nini:'Tsunami'},
 janga_ukame:{re:/\bukame\b/i, neno:'ukame', nini:'Ukame'},
 janga_kimbunga:{re:/kimbunga/i, neno:'kimbunga', nini:'Kimbunga'},
 janga_theluji:{re:/maporomoko ya theluji/i, neno:'maporomoko ya theluji', nini:'Maporomoko ya theluji'},
 janga_mtambao:{re:/mtambao/i, neno:'mtambao wa udongo', nini:'Mtambao wa udongo'},
 volkano_muundo:{re:/volkano/i, neno:'muundo wa volkano', p:[[.50,.15,'Majivu na gesi'],[.50,.41,'Kreta'],[.50,.60,'Bomba kuu'],[.35,.60,'Bomba la pembeni'],[.50,.94,'Chemba ya magma']]},
 udongo_tabaka:{re:/tabaka (za|la) udongo/i, neno:'tabaka za udongo', p:[[.22,.33,'Udongo wa juu'],[.22,.57,'Udongo wa chini'],[.40,.75,'Miamba iliyovunjika'],[.40,.92,'Mwamba mama']]},
 kipima_mvua:{re:/kipima ?mvua/i, neno:'kipima mvua', p:[[.38,.27,'Faneli'],[.39,.52,'Chupa ya kukusanyia'],[.52,.72,'Maji ya mvua'],[.30,.45,'Silinda ya nje']]},
 kupatwa:{re:/kupatwa kwa jua/i, neno:'kupatwa kwa jua', p:[[.20,.22,'Jua'],[.63,.22,'Mwezi'],[.89,.22,'Dunia']]},
 ngozi:{re:/\bngozi\b/i, neno:'ngozi', p:[[.50,.17,'Unywele'],[.08,.40,'Epidemisi'],[.64,.73,'Tezi ya jasho'],[.45,.55,'Tezi ya mafuta'],[.33,.76,'Shina la unywele'],[.60,.93,'Tabaka la mafuta']]},
 ubongo:{re:/\bubongo\b/i, neno:'ubongo', p:[[.25,.12,'Serebramu'],[.75,.66,'Serebelamu'],[.54,.75,'Shina la ubongo']]},
 mifupa:{re:/\bmifupa\b|\bfuvu\b/i, neno:'mfumo wa mifupa', p:[[.50,.04,'Fuvu'],[.40,.28,'Mbavu'],[.36,.44,'Nyonga'],[.34,.60,'Mfupa wa paja'],[.25,.28,'Mfupa wa mkono wa juu']]},
 seli_mnyama:{re:/seli (ya|za) (mnyama|wanyama)/i, neno:'seli ya mnyama', p:[[.96,.50,'Utando wa seli'],[.50,.43,'Kiini'],[.69,.20,'Mitokondria'],[.34,.65,'Saitoplazimu']]},
 mbegu:{re:/\bmbegu\b/i, neno:'mbegu ya maharage', p:[[.08,.50,'Gamba la mbegu (testa)'],[.21,.26,'Plumula'],[.37,.60,'Radiko'],[.20,.60,'Kotiledoni']]},
 neuroni:{re:/neuron|seli (ya|za) neva/i, neno:'seli ya neva', p:[[.14,.15,'Dendraiti'],[.31,.35,'Kiini'],[.59,.52,'Akzoni'],[.83,.85,'Miisho ya akzoni']]},
 figo:{re:/\bfigo\b|mkojo/i, neno:'mfumo wa mkojo', p:[[.08,.20,'Figo'],[.33,.62,'Ureta'],[.50,.79,'Kibofu cha mkojo'],[.50,.95,'Urethra']]},
 mmengenyo:{re:/mmeng.?enyo|\btumbo\b|utumbo/i, neno:'mfumo wa mmeng’enyo wa chakula', p:[[.51,.33,'Umio'],[.14,.50,'Ini'],[.74,.52,'Tumbo'],[.09,.75,'Utumbo mpana'],[.47,.76,'Utumbo mwembamba']]},
 mapafu:{re:/mapafu|upumuaji/i, neno:'mfumo wa upumuaji', p:[[.50,.06,'Zoloto'],[.50,.27,'Koo la hewa (trakea)'],[.54,.47,'Bronkasi'],[.11,.72,'Pafu']]},
 sikio:{re:/\bsikio\b|masikio/i, neno:'sikio', p:[[.06,.30,'Sikio la nje (pina)'],[.36,.53,'Mfereji wa sikio'],[.57,.51,'Kiwambo cha sikio'],[.84,.48,'Koklea']]},
 ua:{re:/\bua\b|\bmaua\b|uchavushaji/i, neno:'ua', p:[[.12,.30,'Petali'],[.26,.33,'Chavulio'],[.50,.135,'Stigma'],[.50,.62,'Ovari'],[.18,.72,'Sepali']]},
 jino:{re:/\bjino\b|\bmeno\b/i, neno:'jino', p:[[.50,.08,'Enameli'],[.30,.24,'Dentini'],[.50,.37,'Pulpa'],[.10,.40,'Ufizi']]},
 moyo:{re:/\bmoyo\b/i, neno:'moyo', p:[[.47,.10,'Aota'],[.72,.27,'Ateri ya mapafu'],[.25,.20,'Vena kava'],[.21,.52,'Atiria ya kulia'],[.82,.47,'Atiria ya kushoto'],[.34,.74,'Ventrikali ya kulia'],[.74,.72,'Ventrikali ya kushoto']]},
 jicho:{re:/\bjicho\b|\bmacho\b/i, neno:'jicho', p:[[.05,.50,'Konea'],[.20,.47,'Lenzi'],[.135,.375,'Irisi'],[.55,.125,'Sklera'],[.45,.80,'Retina'],[.92,.65,'Neva ya optiki']]},
 saketi:{re:/saketi/i, neno:'saketi ya umeme', p:[[.50,.16,'Balbu'],[.50,.92,'Betri (seli)'],[.965,.64,'Swichi (imefungwa)'],[.03,.66,'Waya wa kuunganisha']]},
 seli_mmea:{re:/seli (ya|za) (mmea|mimea)/i, neno:'seli ya mmea', p:[[.11,.62,'Ukuta wa seli'],[.865,.70,'Utando wa seli'],[.29,.40,'Kiini'],[.60,.48,'Vakuoli'],[.82,.51,'Kloroplasti'],[.29,.645,'Saitoplazimu']]},
 mzunguko_wa_maji:{re:/mzunguko wa maji/i, neno:'mzunguko wa maji', p:[[.75,.48,'Mvukizo'],[.76,.27,'Utoneshaji (mawingu)'],[.24,.33,'Mvua'],[.42,.62,'Mtiririko wa juu ya ardhi'],[.28,.82,'Maji ya ardhini'],[.68,.74,'Bahari au ziwa']]}
};
/* Michoro ya kutambua (haina majina ya sehemu): swali la alama 1-3 pekee */
[['sumaku',/uga wa sumaku/i],
['sumaku_mbili',/sumaku (mbili )?(zinazovutana|zinavutana)|ncha za sumaku/i],
['solenoidi',/solenoid/i],
['lenzi',/lenzi (mbinuko|convex)/i],
['lenzi_concave',/lenzi (mbonyeo|concave)/i],
['kapi',/\bkapi\b/i],
['mfumo_kapi',/mfumo wa kapi|kapi mbili/i],
['atomi',/\batomu\b|elektroni/i],
['hali_za_maada',/hali (tatu )?za maada/i],
['uzazi_mwanamke',/uzazi wa (mwanamke|kike)/i],
['uzazi_mwanaume',/uzazi wa (mwanaume|kiume)/i],
['seli_za_damu',/seli (nyekundu|nyeupe|za damu)/i],
['kiungo',/maungio|synovial/i],
['euglena',/euglena/i],
['bakteria',/bakteria/i],
['kuvu',/\bkuvu\b|ukungu/i],
['tegu',/\btegu\b/i],
['ramani_tanzania',/ramani ya tanzania/i],
['mche',/mche wa (kioo|glasi)/i],
['vyombo_maabara',/vyombo vya maabara/i],
['dna',/\bdna\b/i],
['mfumo_jua',/mfumo wa jua|sayari/i],
['msafara_joto',/msafara|convection/i],
['kichomeo',/kichomeo|bunsen/i],
['uotaji',/uotaji/i],
['saketi_mfululizo',/saketi (ya )?mfululizo|series circuit/i],
['saketi_sambamba',/saketi sambamba|parallel circuit/i],
['periskopu',/periskopu/i],
['kamera_tundu',/kamera ya tundu/i],
['wimbi',/\bmawimbi\b|\bwimbi\b/i],
['wimbi_longitudinal',/longitudina/i],
['transfoma',/transfoma|transformer/i],
['uchenjuaji',/uchenjuaji|distillation/i],
['uchenjuaji_sehemu',/uchenjuaji (wa )?sehemu|fractional distillation/i],
['titresheni',/titresheni|titration/i],
['kukusanya_gesi',/gesi juu ya maji/i],
['kukusanya_gesi_hewa',/gesi nyepesi|upward delivery/i],
['kifungo_covalent',/kifungo cha covalent|covalent/i],
['kifungo_maji',/molekuli ya maji/i],
['kifungo_metali',/kifungo cha metali/i],
['jani',/muundo wa (ndani wa )?jani/i],
['mzunguko_damu',/mzunguko wa damu/i],
['maisha_kipepeo',/kipepeo/i],
['maisha_chura',/\bchura\b|vyura/i],
['maisha_mbu',/\bmbu\b/i],
['maisha_inzi',/\binzi\b/i],
['maisha_panzi',/\bpanzi\b/i],
['nyenzo',/\bnyenzo\b|levers?\b/i],
['barometa_manometa',/barometa|manometa/i],
['haidrometa',/haidrometa/i],
['elektroskopu',/elektroskopu/i],
['mota',/mota ya umeme/i],
['akisi',/akisi ya mwanga/i],
['akisi_kamili',/akisi kamili/i],
['mpindo_mwanga',/mpindo wa mwanga|refraction/i],
['vifaa_vipimo',/vernier|mikromita/i],
['chupa_chai',/chupa ya chai|vacuum flask/i],
['utepe_metali',/metali mbili|bimetal/i],
['presi_haidroliki',/haidroliki/i],
['pendulumu',/pendulum/i],
['spring_hooke',/hooke|springi/i],
['mteremko',/mteremko|inclined plane/i],
['kengele_umeme',/kengele ya umeme/i],
['daraja_wheatstone',/wheatstone/i],
['cro',/\bcro\b|kathodi/i],
['rektifaya_daraja',/rektifaya|rectifier/i],
['mwendo_projectile',/projectile/i],
['archimedes',/archimedes/i],
['darubini',/darubini/i],
['mpasuko_kiini',/mpasuko wa kiini|fission/i],
['elektrolisisi_maji',/elektrolisisi|electrolysis/i],
['faneli_kutenganisha',/faneli ya kutenganisha/i],
['kromatografia',/kromatografia/i],
['usablimishaji',/usablimishaji|sublimation/i],
['tanuri_chuma',/tanuri|blast furnace/i],
['uchujaji',/uchujaji|filtration/i],
['gesi_ndani_ya_maji',/gesi ndani ya maji/i],
['seli_galvanic',/galvanic|seli ya kemikali/i],
['mtambo_kichocheo',/kichocheo/i],
['kupasha_mvuke',/kupasha kwa mvuke|water bath/i],
['jedwali_elementi',/jedwali la elementi|periodic table/i],
['mtambo_viwanda',/mtambo wa viwanda/i],
['sindano_gesi',/sindano ya gesi|gas syringe/i],
['kutu',/\bkutu\b/i],
['almasi_grafiti',/almasi|grafiti/i],
['kimiani_ioni',/kimiani|ionic lattice/i],
['mnara_ukenekaji',/ukenekaji/i],
['jaribio_gesi',/maji ya chokaa/i],
['usafishaji_maji',/kusafisha maji|usafishaji wa maji/i],
['kalibu',/kalibu|crucible/i],
['desiketa_kinu',/desiketa|kinu na mchi/i],
['upepo_vipimo',/mwelekeo wa upepo|kasi ya upepo/i],
['kipimajoto_six',/kipima ?joto cha juu na chini/i],
['kunjamano_ufa',/kunjamano|bonde la ufa/i],
['dira',/\bdira\b/i],
['kontua',/kontua/i],
['miamba_moto',/miamba ya moto/i],
['mvua_frontal',/mvua ya frontal|frontal/i],
['kaldera_hatua',/kutokea (kwa )?kaldera/i],
['jiwe_uyoga',/mwamba (wa )?uyoga/i],
['barafu_milima',/barafu|cirque/i],
['bonde_mto',/bonde la mto|uwanda wa mafuriko/i],
['ziwa_kreta',/ziwa la (kaldera|kreta)/i],
['mmomonyoko_korongo',/mmomonyoko|korongo/i],
['mbambuko',/mbambuko|exfoliation/i]].forEach(function(r){ D[r[0]] = {re:r[1], tambua:true}; });
/* Kundi la 1: Biolojia - sehemu za A, B, C */
D.uzazi_mwanamke.tambua = false; D.uzazi_mwanamke.neno = D.uzazi_mwanamke.neno || "mfumo wa uzazi wa mwanamke"; D.uzazi_mwanamke.p = [[0.18, 0.3, "Ovari"], [0.13, 0.06, "Mrija wa falopio"], [0.62, 0.17, "Mfuko wa uzazi"], [0.5, 0.62, "Mlango wa uzazi"], [0.5, 0.82, "Uke"]];
D.kiungo.tambua = false; D.kiungo.neno = D.kiungo.neno || "kiungo cha synovial"; D.kiungo.p = [[0.5, 0.11, "Mfupa"], [0.5, 0.45, "Gegedu"], [0.17, 0.5, "Ute wa synovial"], [0.96, 0.5, "Kapsuli ya kiungo"]];
D.euglena.tambua = false; D.euglena.neno = D.euglena.neno || "Euglena"; D.euglena.p = [[0.31, 0.25, "Flajela"], [0.53, 0.54, "Kiini"], [0.48, 0.43, "Kloroplasti"], [0.27, 0.73, "Vakuoli nywea"], [0.77, 0.34, "Doa la jicho"]];
D.bakteria.tambua = false; D.bakteria.neno = D.bakteria.neno || "bakteria"; D.bakteria.p = [[0.15, 0.93, "Flajela"], [0.79, 0.07, "Pili"], [0.54, 0.41, "DNA"], [0.16, 0.52, "Ukuta wa seli"]];
D.kuvu.tambua = false; D.kuvu.neno = D.kuvu.neno || "kuvu"; D.kuvu.p = [[0.27, 0.14, "Sporanjiamu"], [0.84, 0.11, "Spora"], [0.3, 0.46, "Sporanjiofori"], [0.33, 0.9, "Rizoidi"]];
D.jani.tambua = false; D.jani.neno = D.jani.neno || "muundo wa ndani wa jani"; D.jani.p = [[0.32, 0.1, "Epidemisi ya juu"], [0.26, 0.42, "Seli za palisedi"], [0.1, 0.63, "Seli za sponji"], [0.49, 0.73, "Vena (kifurushi cha mishipa)"]];
D.tegu.tambua = false; D.tegu.neno = D.tegu.neno || "minyoo aina ya tegu"; D.tegu.p = [[0.25, 0.05, "Kulabu"], [0.25, 0.17, "Vinyonyeo"], [0.23, 0.39, "Shingo"], [0.53, 0.76, "Pingili (proglotidi)"]];
D.seli_za_damu.tambua = false; D.seli_za_damu.neno = D.seli_za_damu.neno || "seli za damu"; D.seli_za_damu.p = [[0.29, 0.19, "Seli nyekundu za damu"], [0.21, 0.69, "Seli nyeupe ya damu"], [0.57, 0.11, "Chembe sahani"]];
D.uzazi_mwanaume.tambua = false; D.uzazi_mwanaume.neno = D.uzazi_mwanaume.neno || "mfumo wa uzazi wa mwanaume"; D.uzazi_mwanaume.p = [[0.34, 0.8, "Korodani"], [0.52, 0.27, "Kibofu cha mkojo"], [0.11, 0.76, "Uume"], [0.31, 0.39, "Mrija wa manii"]];
/* Kundi la 2: Fizikia - sehemu za A, B, C */
D.chupa_chai.tambua = false; D.chupa_chai.neno = "chupa ya chai"; D.chupa_chai.p = [[0.5, 0.09, "Kizibo"], [0.17, 0.54, "Ombwe (utupu)"], [0.82, 0.54, "Kuta za kioo"], [0.5, 0.59, "Kimiminika"], [0.72, 0.92, "Kishikizo"]];
D.elektroskopu.tambua = false; D.elektroskopu.neno = "elektroskopu ya jani"; D.elektroskopu.p = [[0.5, 0.06, "Diski ya metali"], [0.44, 0.28, "Kizibo (kihami)"], [0.5, 0.45, "Fimbo ya metali"], [0.41, 0.74, "Majani ya dhahabu"], [0.22, 0.92, "Chupa ya kioo"]];
D.periskopu.tambua = false; D.periskopu.neno = "periskopu"; D.periskopu.p = [[0.51, 0.14, "Kioo bapa cha juu"], [0.49, 0.86, "Kioo bapa cha chini"], [0.07, 0.11, "Mwale wa mwanga unaoingia"]];
D.transfoma.tambua = false; D.transfoma.neno = "transfoma"; D.transfoma.p = [[0.26, 0.56, "Koili ya msingi"], [0.73, 0.48, "Koili ya pili"], [0.46, 0.18, "Kiini cha chuma laini"]];
D.mota.tambua = false; D.mota.neno = "mota ya umeme"; D.mota.p = [[0.13, 0.3, "Ncha ya sumaku (N)"], [0.72, 0.3, "Koili"], [0.31, 0.71, "Komyuteta"], [0.41, 0.73, "Brashi"], [0.21, 0.83, "Ekseli"]];
D.presi_haidroliki.tambua = false; D.presi_haidroliki.neno = "presi ya haidroliki"; D.presi_haidroliki.p = [[0.15, 0.54, "Pistoni ndogo"], [0.76, 0.5, "Pistoni kubwa"], [0.47, 0.89, "Kimiminika"], [0.76, 0.33, "Mzigo"]];
D.kengele_umeme.tambua = false; D.kengele_umeme.neno = "kengele ya umeme"; D.kengele_umeme.p = [[0.86, 0.04, "Gongo"], [0.66, 0.11, "Nyundo"], [0.31, 0.48, "Sumaku-umeme"], [0.59, 0.39, "Amecha"], [0.73, 0.6, "Skrubu ya mguso"], [0.37, 0.93, "Swichi"]];
D.cro.tambua = false; D.cro.neno = "mrija wa miale ya kathodi"; D.cro.p = [[0.18, 0.5, "Bunduki ya elektroni"], [0.51, 0.31, "Bamba za Y"], [0.9, 0.18, "Skrini"]];
/* Kundi la 3: Kemia - sehemu za A, B, C */
D.uchenjuaji.tambua = false; D.uchenjuaji.neno = "uchenjuaji"; D.uchenjuaji.p = [[0.265, 0.04, "Kipimajoto"], [0.194, 0.523, "Chupa ya kuchemshia"], [0.656, 0.432, "Kondensa"], [0.262, 0.806, "Kichomeo"], [0.865, 0.912, "Kioevu kilichochenjuliwa"]];
D.titresheni.tambua = false; D.titresheni.neno = "titresheni"; D.titresheni.p = [[0.596, 0.153, "Byureti"], [0.585, 0.5, "Koki"], [0.596, 0.859, "Chupa konikali"], [0.208, 0.683, "Stendi"]];
D.uchujaji.tambua = false; D.uchujaji.neno = "uchujaji"; D.uchujaji.p = [[0.552, 0.168, "Fimbo ya kioo"], [0.361, 0.241, "Faneli"], [0.412, 0.306, "Mabaki"], [0.464, 0.851, "Kichujiliwa"], [0.865, 0.109, "Bika"]];
D.faneli_kutenganisha.tambua = false; D.faneli_kutenganisha.neno = "kutenganisha vimiminika"; D.faneli_kutenganisha.p = [[0.596, 0.047, "Kizibo"], [0.526, 0.244, "Kimiminika chepesi"], [0.591, 0.33, "Kimiminika kizito"], [0.591, 0.518, "Koki"], [0.499, 0.854, "Bika"]];
D.kukusanya_gesi.tambua = false; D.kukusanya_gesi.neno = "kukusanya gesi juu ya maji"; D.kukusanya_gesi.p = [[0.268, 0.128, "Faneli ya mbubujiko"], [0.233, 0.757, "Chupa ya mmenyuko"], [0.483, 0.419, "Mrija wa kupitishia gesi"], [0.795, 0.419, "Gesi iliyokusanywa"], [0.63, 0.863, "Maji"]];
D.elektrolisisi_maji.tambua = false; D.elektrolisisi_maji.neno = "elektrolisisi ya maji"; D.elektrolisisi_maji.p = [[0.395, 0.079, "Betri"], [0.719, 0.074, "Swichi"], [0.35, 0.671, "Elektrodi"], [0.494, 0.833, "Maji"]];
D.seli_galvanic.tambua = false; D.seli_galvanic.neno = "seli ya galvanic"; D.seli_galvanic.p = [[0.515, 0.112, "Voltimita"], [0.524, 0.32, "Daraja la chumvi"], [0.147, 0.555, "Elektrodi"], [0.745, 0.827, "Myeyusho wa elektrolaiti"]];
D.sindano_gesi.tambua = false; D.sindano_gesi.neno = "kupima ujazo wa gesi"; D.sindano_gesi.p = [[0.207, 0.159, "Faneli ya kudondoshea"], [0.175, 0.821, "Chupa konikali"], [0.692, 0.341, "Sindano ya gesi"], [0.763, 0.703, "Stendi"]];
D.kromatografia.tambua = false; D.kromatografia.neno = "kromatografia ya karatasi"; D.kromatografia.p = [[0.657, 0.365, "Karatasi ya kromatografia"], [0.504, 0.774, "Doa la mwanzo"], [0.504, 0.577, "Rangi zilizotenganishwa"], [0.274, 0.865, "Kiyeyushi"]];
/* Kundi la 4: Jiografia - sehemu za A, B, C */
D.miamba_moto.tambua = false; D.miamba_moto.neno = "maumbo ya miamba ya moto"; D.miamba_moto.p = [[0.303, 0.447, "Lakolithi"], [0.185, 0.65, "Sili"], [0.886, 0.39, "Daiki"], [0.341, 0.887, "Batholithi"], [0.636, 0.05, "Volkano"]];
D.mvua_frontal.tambua = false; D.mvua_frontal.neno = "mvua ya frontal"; D.mvua_frontal.p = [[0.159, 0.571, "Hewa yenye joto"], [0.865, 0.761, "Hewa baridi"], [0.424, 0.158, "Mawingu"], [0.439, 0.761, "Mvua"], [0.659, 0.503, "Uso wa mgongano (front)"]];
D.bonde_mto.tambua = false; D.bonde_mto.neno = "bonde la mto"; D.bonde_mto.p = [[0.506, 0.714, "Mfereji wa mto"], [0.309, 0.454, "Uwanda wa mafuriko"], [0.156, 0.315, "Ukingo wa bonde"], [0.324, 0.785, "Mashapo (aluvia)"]];
D.kunjamano_ufa.tambua = false; D.kunjamano_ufa.neno = "miamba iliyokunjamana na bonde la ufa"; D.kunjamano_ufa.p = [[0.131, 0.642, "Antiklaini (upinde wa juu)"], [0.224, 0.75, "Sinklaini (upinde wa chini)"], [0.711, 0.5, "Bonde la ufa"], [0.654, 0.41, "Kuta za ufa"]];
D.ziwa_kreta.tambua = false; D.ziwa_kreta.neno = "ziwa la kaldera"; D.ziwa_kreta.p = [[0.394, 0.336, "Ziwa la kaldera"], [0.615, 0.186, "Koni ndogo ya volkano"], [0.071, 0.248, "Ukingo wa kaldera"], [0.35, 0.713, "Mpasuko (ufa)"]];
D.barafu_milima.tambua = false; D.barafu_milima.neno = "maumbo ya barafu milimani"; D.barafu_milima.p = [[0.486, 0.054, "Kilele chenye ncha (pyramidal peak)"], [0.506, 0.776, "Ziwa la sake (tarn)"], [0.324, 0.266, "Mgongo mkali (arete)"], [0.412, 0.64, "Sake (cirque)"]];
D.upepo_vipimo.tambua = false; D.upepo_vipimo.neno = "vifaa vya kupima upepo"; D.upepo_vipimo.p = [[0.471, 0.207, "Kionyesha mwelekeo wa upepo"], [0.909, 0.13, "Vikombe vya anemomita"], [0.277, 0.74, "Nguzo"]];
D.kipimajoto_six.tambua = false; D.kipimajoto_six.neno = "kipimajoto cha juu na chini"; D.kipimajoto_six.p = [[0.283, 0.144, "Balbu"], [0.212, 0.497, "Alama ya kiashiria"], [0.488, 0.904, "Zebaki"]];
D.mmomonyoko_korongo.tambua = false; D.mmomonyoko_korongo.neno = "mmomonyoko wa korongo"; D.mmomonyoko_korongo.p = [[0.383, 0.355, "Korongo"], [0.721, 0.696, "Mashapo yaliyotuama"], [0.368, 0.075, "Miti (uoto)"], [0.103, 0.628, "Tabaka za udongo"]];
/* Kundi la 5: Fizikia (2) - sehemu za A, B, C */
D.lenzi.tambua = false; D.lenzi.neno = "lenzi mbinuko"; D.lenzi.p = [[0.156, 0.282, "Miale inayoingia (sambamba)"], [0.406, 0.82, "Lenzi mbinuko"], [0.786, 0.499, "Fokasi"]];
D.mfumo_kapi.tambua = false; D.mfumo_kapi.neno = "mfumo wa kapi mbili"; D.mfumo_kapi.p = [[0.501, 0.182, "Kapi isiyosogea"], [0.501, 0.624, "Kapi inayosogea"], [0.093, 0.571, "Nguvu ya kuvuta (juhudi)"], [0.606, 0.912, "Mzigo"]];
D.saketi_sambamba.tambua = false; D.saketi_sambamba.neno = "saketi sambamba"; D.saketi_sambamba.p = [[0.449, 0.127, "Betri"], [0.089, 0.359, "Swichi"], [0.535, 0.547, "Balbu"], [0.939, 0.547, "Makutano ya waya"]];
D.akisi.tambua = false; D.akisi.neno = "akisi ya mwanga"; D.akisi.p = [[0.141, 0.337, "Mwale unaoingia"], [0.862, 0.36, "Mwale ulioakisiwa"], [0.5, 0.184, "Mstari wa pembemraba"], [0.171, 0.874, "Kioo bapa"]];
D.mpindo_mwanga.tambua = false; D.mpindo_mwanga.neno = "mpindo wa mwanga"; D.mpindo_mwanga.p = [[0.191, 0.086, "Mwale unaoingia"], [0.509, 0.528, "Mwale uliopinda"], [0.748, 0.883, "Mwale unaotoka"], [0.441, 0.127, "Mstari wa pembemraba"], [0.806, 0.617, "Kipande cha kioo"]];
D.archimedes.tambua = false; D.archimedes.neno = "kanuni ya Archimedes"; D.archimedes.p = [[0.288, 0.259, "Mizani ya spiringi"], [0.338, 0.759, "Kitu kilichozamishwa"], [0.185, 0.877, "Maji"], [0.845, 0.862, "Maji yaliyohamishwa"]];
D.mteremko.tambua = false; D.mteremko.neno = "nguvu kwenye mteremko"; D.mteremko.p = [[0.489, 0.767, "Uzito"], [0.386, 0.118, "Nguvu ya mwitikio (normal)"], [0.753, 0.159, "Nguvu inayoelekea juu ya mteremko"], [0.171, 0.835, "Uso wa mteremko"]];
D.wimbi.tambua = false; D.wimbi.neno = "wimbi"; D.wimbi.p = [[0.365, 0.149, "Urefu wa wimbi"], [0.144, 0.416, "Amplitudi"], [0.571, 0.252, "Kilele"], [0.356, 0.859, "Bonde"]];
D.spring_hooke.tambua = false; D.spring_hooke.neno = "kanuni ya Hooke"; D.spring_hooke.p = [[0.624, 0.38, "Spiringi"], [0.922, 0.556, "Rula"], [0.624, 0.792, "Uzito"], [0.195, 0.703, "Stendi"]];
/* Kundi la 6: Biolojia (2) - sehemu za A, B, C */
D.maisha_kipepeo.tambua = false; D.maisha_kipepeo.neno = "mzunguko wa maisha ya kipepeo"; D.maisha_kipepeo.p = [[0.518, 0.13, "Mayai"], [0.804, 0.465, "Kiwavi"], [0.512, 0.834, "Pupa (bundo)"], [0.2, 0.488, "Kipepeo kamili"]];
D.maisha_chura.tambua = false; D.maisha_chura.neno = "mzunguko wa maisha ya chura"; D.maisha_chura.p = [[0.503, 0.131, "Mayai"], [0.777, 0.475, "Kiluwiluwi"], [0.6, 0.852, "Chura mchanga"], [0.194, 0.496, "Chura mkubwa"]];
D.maisha_mbu.tambua = false; D.maisha_mbu.neno = "mzunguko wa maisha ya mbu"; D.maisha_mbu.p = [[0.506, 0.072, "Mayai"], [0.801, 0.559, "Lava (kiluwiluwi)"], [0.486, 0.813, "Pupa (bundo)"], [0.177, 0.462, "Mbu kamili"]];
D.maisha_inzi.tambua = false; D.maisha_inzi.neno = "mzunguko wa maisha ya inzi"; D.maisha_inzi.p = [[0.524, 0.124, "Mayai"], [0.818, 0.484, "Buu (lava)"], [0.518, 0.883, "Pupa"], [0.18, 0.5, "Inzi kamili"]];
D.maisha_panzi.tambua = false; D.maisha_panzi.neno = "mzunguko wa maisha ya panzi"; D.maisha_panzi.p = [[0.527, 0.188, "Panzi kamili"], [0.783, 0.74, "Mayai"], [0.203, 0.756, "Panzi mchanga (nimfa)"]];
D.uotaji.tambua = false; D.uotaji.neno = "uotaji wa mbegu"; D.uotaji.p = [[0.127, 0.748, "Mbegu"], [0.542, 0.755, "Mzizi wa mwanzo (radikali)"], [0.5, 0.374, "Kotiledoni"], [0.859, 0.045, "Majani halisi"]];
D.mzunguko_damu.tambua = false; D.mzunguko_damu.neno = "mzunguko wa damu"; D.mzunguko_damu.p = [[0.389, 0.159, "Mapafu"], [0.499, 0.571, "Moyo"], [0.499, 0.865, "Mishipa midogo ya damu (kapilari)"]];
D.dna.tambua = false; D.dna.neno = "DNA"; D.dna.p = [[0.382, 0.079, "Jozi za besi"], [0.908, 0.489, "Uti wa sukari na fosfeti"]];
D.hali_za_maada.tambua = false; D.hali_za_maada.neno = "hali tatu za maada"; D.hali_za_maada.p = [[0.135, 0.531, "Yabisi (mango)"], [0.5, 0.632, "Kimiminika"], [0.818, 0.508, "Gesi"]];
/* Kundi la 7: Fizikia (3) - sehemu za A, B, C */
D.lenzi_concave.tambua = false; D.lenzi_concave.neno = "lenzi mbonyeo"; D.lenzi_concave.p = [[0.097, 0.267, "Mwale unaoingia"], [0.509, 0.803, "Lenzi mbonyeo"], [0.197, 0.502, "Fokasi isiyo halisi"], [0.818, 0.076, "Mwale uliotawanywa"]];
D.kapi.tambua = false; D.kapi.neno = "kapi moja isiyosogea"; D.kapi.p = [[0.561, 0.324, "Kapi"], [0.171, 0.83, "Mzigo"], [0.795, 0.521, "Kamba"], [0.885, 0.497, "Nguvu ya kuvuta (juhudi)"]];
D.saketi_mfululizo.tambua = false; D.saketi_mfululizo.neno = "saketi ya mfululizo"; D.saketi_mfululizo.p = [[0.458, 0.127, "Betri"], [0.091, 0.512, "Swichi"], [0.364, 0.874, "Balbu"], [0.951, 0.389, "Waya wa kuunganisha"]];
D.barometa_manometa.tambua = false; D.barometa_manometa.neno = "barometa na manometa"; D.barometa_manometa.p = [[0.25, 0.116, "Ombwe (utupu)"], [0.25, 0.451, "Zebaki kwenye mrija"], [0.097, 0.847, "Bakuli la zebaki"], [0.93, 0.481, "Manometa"]];
D.haidrometa.tambua = false; D.haidrometa.neno = "haidrometa"; D.haidrometa.p = [[0.504, 0.082, "Shingo yenye vipimo"], [0.504, 0.583, "Balbu ya kuelea"], [0.504, 0.724, "Risasi (uzito)"], [0.294, 0.377, "Kimiminika"]];
D.vifaa_vipimo.tambua = false; D.vifaa_vipimo.neno = "vernier caliper na mikromita"; D.vifaa_vipimo.p = [[0.288, 0.642, "Skeli kuu ya vernier caliper"], [0.096, 0.082, "Taya za vernier caliper"], [0.656, 0.244, "Kifundo cha mikromita"], [0.928, 0.642, "Fremu ya mikromita"]];
D.utepe_metali.tambua = false; D.utepe_metali.neno = "utepe wa metali mbili"; D.utepe_metali.p = [[0.059, 0.198, "Kishikizo"], [0.553, 0.264, "Metali ya juu"], [0.671, 0.374, "Metali ya chini"], [0.5, 0.565, "Chanzo cha joto"]];
D.msafara_joto.tambua = false; D.msafara_joto.neno = "msafara wa joto"; D.msafara_joto.p = [[0.498, 0.071, "Kipimajoto"], [0.216, 0.63, "Mikondo ya msafara"], [0.796, 0.453, "Maji"], [0.498, 0.909, "Chanzo cha joto"]];
D.solenoidi.tambua = false; D.solenoidi.neno = "uga wa sumaku wa solenoidi"; D.solenoidi.p = [[0.394, 0.374, "Solenoidi (koili)"], [0.5, 0.036, "Mistari ya uga wa sumaku"], [0.506, 0.904, "Betri"]];
/* Kundi la mwisho: masomo mchanganyiko */
D.sumaku.tambua = false; D.sumaku.neno = "uga wa sumaku"; D.sumaku.p = [[0.39, 0.56, "Ncha ya kaskazini (N)"], [0.6, 0.56, "Ncha ya kusini (S)"], [0.5, 0.12, "Mistari ya uga wa sumaku"]];
D.atomi.tambua = false; D.atomi.neno = "atomu"; D.atomi.p = [[0.5, 0.52, "Kiini"], [0.5, 0.31, "Ganda la ndani"], [0.14, 0.56, "Elektroni"], [0.5, 0.07, "Ganda la nje"]];
D.mche.tambua = false; D.mche.neno = "mtawanyiko wa mwanga"; D.mche.p = [[0.12, 0.72, "Mwanga mweupe"], [0.55, 0.3, "Mche wa kioo"], [0.93, 0.71, "Spektra (rangi)"]];
D.vyombo_maabara.tambua = false; D.vyombo_maabara.neno = "vyombo vya maabara"; D.vyombo_maabara.p = [[0.3, 0.18, "Chupa konikali"], [0.8, 0.37, "Bika"], [0.26, 0.7, "Kimiminika"]];
D.mfumo_jua.tambua = false; D.mfumo_jua.neno = "mfumo wa jua"; D.mfumo_jua.p = [[0.5, 0.5, "Jua"], [0.5, 0.05, "Obiti"], [0.77, 0.26, "Sayari yenye pete (Zohali)"]];
D.kichomeo.tambua = false; D.kichomeo.neno = "kupasha kwa kichomeo"; D.kichomeo.p = [[0.5, 0.22, "Bika"], [0.3, 0.42, "Wavu wa waya"], [0.24, 0.7, "Stendi ya miguu mitatu"], [0.5, 0.78, "Kichomeo cha Bunsen"]];
D.kifungo_covalent.tambua = false; D.kifungo_covalent.neno = "kifungo cha kovalenti"; D.kifungo_covalent.p = [[0.28, 0.5, "Kiini cha atomu"], [0.5, 0.49, "Elektroni zinazochangiwa"], [0.1, 0.23, "Elektroni ya ganda la nje"]];
D.nyenzo.tambua = false; D.nyenzo.neno = "madaraja ya nyenzo"; D.nyenzo.p = [[0.52, 0.27, "Egemeo"], [0.86, 0.11, "Mzigo"], [0.12, 0.09, "Juhudi"]];
D.wimbi_longitudinal.tambua = false; D.wimbi_longitudinal.neno = "wimbi la mgandamizo"; D.wimbi_longitudinal.p = [[0.52, 0.6, "Mgandamizo"], [0.66, 0.45, "Mtawanyiko"], [0.34, 0.1, "Urefu wa wimbi"]];
D.pendulumu.tambua = false; D.pendulumu.neno = "pendulumu"; D.pendulumu.p = [[0.5, 0.13, "Kishikizo"], [0.5, 0.55, "Uzi"], [0.5, 0.91, "Tufe (bob)"], [0.7, 0.9, "Mwelekeo wa mtetemo"]];
D.daraja_wheatstone.tambua = false; D.daraja_wheatstone.neno = "daraja la Wheatstone"; D.daraja_wheatstone.p = [[0.5, 0.39, "Galvanomita"], [0.27, 0.23, "Kizuizi (resista)"], [0.29, 0.92, "Betri"], [0.72, 0.89, "Swichi"]];
D.rektifaya_daraja.tambua = false; D.rektifaya_daraja.neno = "rekitifaya ya daraja"; D.rektifaya_daraja.p = [[0.1, 0.44, "Chanzo cha umeme wa AC"], [0.44, 0.28, "Dayodi"], [0.94, 0.72, "Kizuizi cha mzigo"]];
D.mwendo_projectile.tambua = false; D.mwendo_projectile.neno = "mwendo wa projektaili"; D.mwendo_projectile.p = [[0.2, 0.76, "Projektaili"], [0.3, 0.86, "Kijenzi cha mlalo cha mwendokasi"], [0.09, 0.5, "Kijenzi cha wima cha mwendokasi"], [0.5, 0.07, "Kilele cha njia"]];
D.akisi_kamili.tambua = false; D.akisi_kamili.neno = "akisi kamili ya ndani"; D.akisi_kamili.p = [[0.1, 0.82, "Mwale unaoingia"], [0.5, 0.06, "Sehemu ya akisi kamili"], [0.7, 0.37, "Mwale ulioakisiwa"], [0.25, 0.3, "Kioo"]];
D.darubini.tambua = false; D.darubini.neno = "darubini"; D.darubini.p = [[0.28, 0.3, "Lenzi ya kitu"], [0.78, 0.35, "Lenzi ya jicho"], [0.6, 0.5, "Fokasi"], [0.14, 0.17, "Miale inayoingia"]];
D.mpasuko_kiini.tambua = false; D.mpasuko_kiini.neno = "mpasuko wa kiini"; D.mpasuko_kiini.p = [[0.07, 0.5, "Neutroni inayogonga"], [0.37, 0.5, "Kiini kizito"], [0.69, 0.2, "Kiini kipya"], [0.89, 0.29, "Neutroni iliyotolewa"]];
D.sumaku_mbili.tambua = false; D.sumaku_mbili.neno = "sumaku mbili zinazovutana"; D.sumaku_mbili.p = [[0.23, 0.5, "Sumaku"], [0.5, 0.5, "Mistari ya uga inayovutana"], [0.66, 0.5, "Ncha ya kusini (S)"]];
D.uchenjuaji_sehemu.tambua = false; D.uchenjuaji_sehemu.neno = "uchenjuaji wa sehemu"; D.uchenjuaji_sehemu.p = [[0.16, 0.1, "Kipimajoto"], [0.16, 0.5, "Safu ya kugawanyia"], [0.45, 0.43, "Kondensa"], [0.14, 0.93, "Mchanganyiko"], [0.84, 0.93, "Kilichochenjuliwa"]];
D.usablimishaji.tambua = false; D.usablimishaji.neno = "usablimishaji"; D.usablimishaji.p = [[0.5, 0.06, "Pamba"], [0.25, 0.44, "Kisahani cha mvuke"], [0.4, 0.54, "Mchanganyiko wa yabisi"], [0.48, 0.81, "Kichomeo"]];
D.tanuri_chuma.tambua = false; D.tanuri_chuma.neno = "tanuru la kuyeyushia chuma"; D.tanuri_chuma.p = [[0.5, 0.12, "Mahali pa kuingizia malighafi"], [0.2, 0.66, "Mrija wa hewa ya moto"], [0.87, 0.9, "Tundu la kutolea chuma"], [0.5, 0.82, "Chuma kilichoyeyuka"]];
D.kifungo_maji.tambua = false; D.kifungo_maji.neno = "molekuli ya maji"; D.kifungo_maji.p = [[0.5, 0.5, "Kiini cha oksijeni"], [0.14, 0.5, "Atomu ya hidrojeni"], [0.26, 0.5, "Elektroni zinazochangiwa"], [0.5, 0.04, "Elektroni zisizochangiwa"]];
D.grafu_nishati = {re:/nishati ya uamilisho|exothermic|endothermic|unaotoa joto|unaofyonza joto/i, neno:"grafu ya nishati ya mmenyuko", p:[[0.16, 0.28, "Viitikio"], [0.47, 0.09, "Nishati ya uamilisho"], [0.8, 0.42, "Mazao ya mmenyuko unaotoa joto"], [0.8, 0.7, "Mazao ya mmenyuko unaofyonza joto"]]};
D.gesi_ndani_ya_maji.tambua = false; D.gesi_ndani_ya_maji.neno = "kuyeyusha gesi inayoyeyuka sana"; D.gesi_ndani_ya_maji.p = [[0.26, 0.7, "Chupa ya gesi"], [0.5, 0.04, "Mrija wa kupitishia gesi"], [0.76, 0.75, "Maji"]];
D.kukusanya_gesi_hewa.tambua = false; D.kukusanya_gesi_hewa.neno = "kukusanya gesi kwa kuhamisha hewa"; D.kukusanya_gesi_hewa.p = [[0.2, 0.85, "Chupa ya mmenyuko"], [0.38, 0.26, "Mrija wa kupitishia gesi"], [0.66, 0.18, "Mtungi wa gesi"], [0.9, 0.45, "Stendi"]];
D.mtambo_kichocheo.tambua = false; D.mtambo_kichocheo.neno = "mtambo wenye kichocheo"; D.mtambo_kichocheo.p = [[0.44, 0.29, "Tabaka la kichocheo"], [0.77, 0.4, "Kipoozaji"], [0.76, 0.87, "Zao la kimiminika"], [0.06, 0.26, "Gesi zinazoingia"]];
D.kupasha_mvuke.tambua = false; D.kupasha_mvuke.neno = "kupasha kwa mvuke"; D.kupasha_mvuke.p = [[0.5, 0.18, "Kisahani cha mvuke"], [0.4, 0.37, "Maji yanayochemka"], [0.3, 0.53, "Wavu wa waya"], [0.4, 0.82, "Kichomeo"]];
D.jedwali_elementi.tambua = false; D.jedwali_elementi.neno = "jedwali la elementi"; D.jedwali_elementi.p = [[0.03, 0.3, "Kundi la I (metali za alkali)"], [0.97, 0.3, "Gesi adimu"], [0.35, 0.55, "Elementi za mpito"], [0.45, 0.85, "Lanthanidi na aktinidi"]];
D.kifungo_metali.tambua = false; D.kifungo_metali.neno = "kifungo cha metali"; D.kifungo_metali.p = [[0.31, 0.12, "Ioni chanya ya metali"], [0.4, 0.17, "Elektroni huru"]];
D.mtambo_viwanda.tambua = false; D.mtambo_viwanda.neno = "mtambo wa viwandani"; D.mtambo_viwanda.p = [[0.45, 0.45, "Kinu cha mmenyuko"], [0.62, 0.9, "Pampu"], [0.8, 0.3, "Mnara wa kunyunyizia"], [0.18, 0.5, "Chemba ya kwanza"]];
D.kutu.tambua = false; D.kutu.neno = "jaribio la kutu"; D.kutu.p = [[0.22, 0.35, "Msumari"], [0.48, 0.38, "Kizibo"], [0.72, 0.82, "Kikaushio"], [0.27, 0.75, "Maji"]];
D.almasi_grafiti.tambua = false; D.almasi_grafiti.neno = "miundo ya kaboni"; D.almasi_grafiti.p = [[0.26, 0.25, "Almasi"], [0.7, 0.45, "Grafiti"], [0.25, 0.09, "Atomu ya kaboni"], [0.66, 0.62, "Kani dhaifu kati ya tabaka"]];
D.kimiani_ioni.tambua = false; D.kimiani_ioni.neno = "kimiani cha ioni"; D.kimiani_ioni.p = [[0.1, 0.82, "Ioni kubwa"], [0.34, 0.87, "Ioni ndogo"], [0.23, 0.85, "Kifungo cha ioni"]];
D.mnara_ukenekaji.tambua = false; D.mnara_ukenekaji.neno = "mnara wa kugawanya mafuta"; D.mnara_ukenekaji.p = [[0.15, 0.82, "Tanuru"], [0.62, 0.5, "Mnara wa kugawanyia"], [0.92, 0.23, "Sehemu nyepesi"], [0.92, 0.74, "Sehemu nzito"]];
D.jaribio_gesi.tambua = false; D.jaribio_gesi.neno = "upimaji wa gesi"; D.jaribio_gesi.p = [[0.22, 0.62, "Mchanganyiko wa mmenyuko"], [0.26, 0.23, "Kizibo"], [0.58, 0.04, "Mrija wa kupitishia gesi"], [0.84, 0.82, "Kioevu cha kupimia"]];
D.usafishaji_maji.tambua = false; D.usafishaji_maji.neno = "usafishaji wa maji"; D.usafishaji_maji.p = [[0.15, 0.4, "Chujio la takataka"], [0.38, 0.7, "Tanki la kutuamisha"], [0.63, 0.65, "Tanki la kuchuja"], [0.87, 0.6, "Tanki la maji safi"]];
D.kalibu.tambua = false; D.kalibu.neno = "kupasha kwenye kalibu"; D.kalibu.p = [[0.45, 0.08, "Mfuniko"], [0.5, 0.28, "Kalibu"], [0.3, 0.43, "Pembetatu ya udongo"], [0.48, 0.7, "Kichomeo"]];
D.desiketa_kinu.tambua = false; D.desiketa_kinu.neno = "vifaa vya maabara"; D.desiketa_kinu.p = [[0.28, 0.35, "Desiketa"], [0.25, 0.85, "Kikaushio"], [0.8, 0.8, "Kinu"], [0.9, 0.5, "Mchi"]];
D.dira.tambua = false; D.dira.neno = "dira"; D.dira.p = [[0.5, 0.08, "Kaskazini"], [0.94, 0.5, "Mashariki"], [0.5, 0.93, "Kusini"], [0.06, 0.5, "Magharibi"]];
D.kontua.tambua = false; D.kontua.neno = "ramani ya kontua"; D.kontua.p = [[0.36, 0.19, "Kilele cha mlima"], [0.55, 0.78, "Mto"], [0.12, 0.62, "Mstari wa kontua"]];
D.kaldera_hatua.tambua = false; D.kaldera_hatua.neno = "kutokea kwa kaldera"; D.kaldera_hatua.p = [[0.16, 0.2, "Koni ya volkano"], [0.17, 0.75, "Chemba ya magma"], [0.8, 0.28, "Kaldera"]];
D.jiwe_uyoga.tambua = false; D.jiwe_uyoga.neno = "mwamba uyoga"; D.jiwe_uyoga.p = [[0.5, 0.18, "Kofia ya mwamba mgumu"], [0.48, 0.62, "Shingo iliyomomonyolewa"], [0.2, 0.49, "Upepo"], [0.2, 0.85, "Mchanga"]];
D.mbambuko.tambua = false; D.mbambuko.neno = "mbambuko wa mwamba"; D.mbambuko.p = [[0.52, 0.13, "Tabaka linalobambuka"], [0.38, 0.7, "Mwamba mama"], [0.72, 0.62, "Ufa"]];
/* Kiingereza (sekondari): jina, maneno ya kutambua, sehemu kwa mpangilio wa p */
var EN = {
 moyo:{neno:"heart", re:/\bheart\b/i, p:["Aorta", "Pulmonary artery", "Vena cava", "Right atrium", "Left atrium", "Right ventricle", "Left ventricle"]},
 jicho:{neno:"human eye", re:/\beye\b/i, p:["Cornea", "Lens", "Iris", "Sclera", "Retina", "Optic nerve"]},
 sikio:{neno:"human ear", re:/\bear\b|hearing/i, p:["Pinna", "Auditory canal", "Ear drum", "Cochlea"]},
 jino:{neno:"tooth", re:/\btooth\b|\bteeth\b/i, p:["Enamel", "Dentine", "Pulp", "Gum"]},
 ua:{neno:"flower", re:/\bflowers?\b|pollination/i, p:["Petal", "Anther", "Stigma", "Ovary", "Sepal"]},
 mbegu:{neno:"bean seed", re:/\bseeds?\b/i, p:["Testa", "Plumule", "Radicle", "Cotyledon"]},
 neuroni:{neno:"neurone", re:/neur(on|one)|nerve cell/i, p:["Dendrite", "Nucleus", "Axon", "Axon terminals"]},
 figo:{neno:"urinary system", re:/kidney|urinary|excretion/i, p:["Kidney", "Ureter", "Urinary bladder", "Urethra"]},
 mmengenyo:{neno:"digestive system", re:/digest|alimentary/i, p:["Oesophagus", "Liver", "Stomach", "Large intestine", "Small intestine"]},
 mapafu:{neno:"respiratory system", re:/lungs?\b|respiratory|breathing/i, p:["Larynx", "Trachea", "Bronchus", "Lung"]},
 ngozi:{neno:"human skin", re:/\bskin\b/i, p:["Hair", "Epidermis", "Sweat gland", "Sebaceous gland", "Hair root", "Fat layer"]},
 ubongo:{neno:"human brain", re:/\bbrain\b/i, p:["Cerebrum", "Cerebellum", "Brain stem"]},
 mifupa:{neno:"human skeleton", re:/skeleton|skeletal/i, p:["Skull", "Ribs", "Pelvis", "Femur", "Humerus"]},
 seli_mnyama:{neno:"animal cell", re:/animal cell/i, p:["Cell membrane", "Nucleus", "Mitochondrion", "Cytoplasm"]},
 seli_mmea:{neno:"plant cell", re:/plant cell/i, p:["Cell wall", "Cell membrane", "Nucleus", "Vacuole", "Chloroplast", "Cytoplasm"]},
 uzazi_mwanamke:{neno:"female reproductive system", re:/female reproductive/i, p:["Ovary", "Fallopian tube", "Uterus", "Cervix", "Vagina"]},
 uzazi_mwanaume:{neno:"male reproductive system", re:/male reproductive/i, p:["Testis", "Urinary bladder", "Penis", "Sperm duct"]},
 kiungo:{neno:"synovial joint", re:/synovial|\bjoints?\b/i, p:["Bone", "Cartilage", "Synovial fluid", "Joint capsule"]},
 euglena:{neno:"Euglena", re:/euglena/i, p:["Flagellum", "Nucleus", "Chloroplast", "Contractile vacuole", "Eye spot"]},
 bakteria:{neno:"bacterium", re:/bacteri/i, p:["Flagellum", "Pili", "DNA", "Cell wall"]},
 kuvu:{neno:"fungus (mould)", re:/fung(us|i)\b|mould/i, p:["Sporangium", "Spores", "Sporangiophore", "Rhizoids"]},
 jani:{neno:"internal structure of a leaf", re:/structure of (a |the )?leaf|leaf structure/i, p:["Upper epidermis", "Palisade cells", "Spongy cells", "Vein (vascular bundle)"]},
 tegu:{neno:"tapeworm", re:/tapeworm|taenia/i, p:["Hooks", "Suckers", "Neck", "Proglottid"]},
 seli_za_damu:{neno:"blood cells", re:/blood cells?/i, p:["Red blood cells", "White blood cell", "Platelet"]},
 mzunguko_damu:{neno:"blood circulatory system", re:/circulat/i, p:["Lungs", "Heart", "Blood capillaries"]},
 uotaji:{neno:"seed germination", re:/germination/i, p:["Seed", "Radicle", "Cotyledon", "Foliage leaves"]},
 dna:{neno:"DNA molecule", re:/\bDNA\b/i, p:["Base pairs", "Sugar-phosphate backbone"]},
 maisha_kipepeo:{neno:"life cycle of a butterfly", re:/butterfly/i, p:["Eggs", "Caterpillar (larva)", "Pupa", "Adult butterfly"]},
 maisha_chura:{neno:"life cycle of a frog", re:/\bfrog|toad/i, p:["Eggs", "Tadpole", "Froglet", "Adult frog"]},
 maisha_mbu:{neno:"life cycle of a mosquito", re:/mosquito/i, p:["Eggs", "Larva", "Pupa", "Adult mosquito"]},
 maisha_inzi:{neno:"life cycle of a housefly", re:/house ?fl(y|ies)/i, p:["Eggs", "Larva (maggot)", "Pupa", "Adult housefly"]},
 maisha_panzi:{neno:"life cycle of a grasshopper", re:/grasshopper/i, p:["Adult grasshopper", "Eggs", "Nymph"]},
 volkano_muundo:{neno:"structure of a volcano", re:/volcan/i, p:["Ash and gases", "Crater", "Main vent", "Side vent", "Magma chamber"]},
 udongo_tabaka:{neno:"soil profile", re:/soil (profile|layers|horizons)/i, p:["Topsoil", "Subsoil", "Broken rock", "Parent rock"]},
 kipima_mvua:{neno:"rain gauge", re:/rain ?gauge/i, p:["Funnel", "Collecting bottle", "Rain water", "Outer cylinder"]},
 kupatwa:{neno:"eclipse of the sun", re:/solar eclipse|eclipse of the sun/i, p:["Sun", "Moon", "Earth"]},
 saketi:{neno:"electric circuit", re:/electric(al)? circuit/i, p:["Bulb", "Battery (cells)", "Switch (closed)", "Connecting wire"]},
 mzunguko_wa_maji:{neno:"water cycle", re:/water cycle|hydrological/i, p:["Evaporation", "Condensation (clouds)", "Rain", "Surface runoff", "Ground water", "Sea or lake"]},
 sumaku:{neno:"magnetic field of a bar magnet", re:/bar magnet|magnetic field/i, p:["North pole (N)", "South pole (S)", "Magnetic field lines"]},
 sumaku_mbili:{neno:"two attracting magnets", re:/attracti(on|ng) (of )?(magnets|poles)/i, p:["Magnet", "Attracting field lines", "South pole (S)"]},
 solenoidi:{neno:"magnetic field of a solenoid", re:/solenoid/i, p:["Solenoid (coil)", "Magnetic field lines", "Battery"]},
 lenzi:{neno:"convex lens", re:/convex lens|converging lens/i, p:["Incoming parallel rays", "Convex lens", "Focal point"]},
 lenzi_concave:{neno:"concave lens", re:/concave lens|diverging lens/i, p:["Incident ray", "Concave lens", "Virtual focus", "Diverged ray"]},
 kapi:{neno:"single fixed pulley", re:/pulley/i, p:["Pulley", "Load", "Rope", "Effort"]},
 mfumo_kapi:{neno:"two-pulley system", re:/pulley system|block and tackle/i, p:["Fixed pulley", "Movable pulley", "Effort", "Load"]},
 atomi:{neno:"atom", re:/\batoms?\b|atomic structure/i, p:["Nucleus", "Inner shell", "Electron", "Outer shell"]},
 hali_za_maada:{neno:"three states of matter", re:/states of matter/i, p:["Solid", "Liquid", "Gas"]},
 mche:{neno:"dispersion of light", re:/dispersion|prism/i, p:["White light", "Glass prism", "Spectrum"]},
 vyombo_maabara:{neno:"laboratory apparatus", re:/laboratory apparatus/i, p:["Conical flask", "Beaker", "Liquid"]},
 mfumo_jua:{neno:"solar system", re:/solar system|planets/i, p:["Sun", "Orbit", "Ringed planet (Saturn)"]},
 msafara_joto:{neno:"convection", re:/convection/i, p:["Thermometer", "Convection currents", "Water", "Heat source"]},
 kichomeo:{neno:"heating with a Bunsen burner", re:/bunsen/i, p:["Beaker", "Wire gauze", "Tripod stand", "Bunsen burner"]},
 saketi_mfululizo:{neno:"series circuit", re:/series circuit|in series/i, p:["Battery", "Switch", "Bulb", "Connecting wire"]},
 saketi_sambamba:{neno:"parallel circuit", re:/parallel circuit|in parallel/i, p:["Battery", "Switch", "Bulb", "Wire junction"]},
 periskopu:{neno:"periscope", re:/periscope/i, p:["Upper plane mirror", "Lower plane mirror", "Incident ray of light"]},
 wimbi:{neno:"transverse wave", re:/transverse wave|\bwaves?\b/i, p:["Wavelength", "Amplitude", "Crest", "Trough"]},
 wimbi_longitudinal:{neno:"longitudinal wave", re:/longitudinal|sound waves?/i, p:["Compression", "Rarefaction", "Wavelength"]},
 transfoma:{neno:"transformer", re:/transformer/i, p:["Primary coil", "Secondary coil", "Soft iron core"]},
 uchenjuaji:{neno:"simple distillation", re:/distillation/i, p:["Thermometer", "Distillation flask", "Condenser", "Burner", "Distillate"]},
 uchenjuaji_sehemu:{neno:"fractional distillation", re:/fractional distillation/i, p:["Thermometer", "Fractionating column", "Condenser", "Mixture", "Distillate"]},
 titresheni:{neno:"titration", re:/titration/i, p:["Burette", "Tap", "Conical flask", "Stand"]},
 kukusanya_gesi:{neno:"collection of gas over water", re:/over water/i, p:["Thistle funnel", "Reaction flask", "Delivery tube", "Collected gas", "Water"]},
 kukusanya_gesi_hewa:{neno:"collection of gas by displacement of air", re:/displacement of air|upward delivery/i, p:["Reaction flask", "Delivery tube", "Gas jar", "Stand"]},
 kifungo_covalent:{neno:"covalent bond", re:/covalent/i, p:["Atomic nucleus", "Shared electrons", "Outer shell electron"]},
 kifungo_maji:{neno:"water molecule", re:/water molecule/i, p:["Oxygen nucleus", "Hydrogen atom", "Shared electrons", "Lone pair electrons"]},
 kifungo_metali:{neno:"metallic bond", re:/metallic bond/i, p:["Positive metal ion", "Free electron"]},
 nyenzo:{neno:"classes of levers", re:/\blevers?\b/i, p:["Fulcrum", "Load", "Effort"]},
 barometa_manometa:{neno:"barometer and manometer", re:/barometer|manometer/i, p:["Vacuum", "Mercury column", "Mercury dish", "Manometer"]},
 haidrometa:{neno:"hydrometer", re:/hydrometer/i, p:["Graduated stem", "Float bulb", "Lead shots", "Liquid"]},
 elektroskopu:{neno:"gold leaf electroscope", re:/electroscope/i, p:["Metal cap", "Insulating stopper", "Metal rod", "Gold leaves", "Glass jar"]},
 mota:{neno:"electric motor", re:/electric motor|d\.?c\.? motor/i, p:["North pole", "Coil", "Commutator", "Brush", "Axle"]},
 akisi:{neno:"reflection of light", re:/reflection of light|laws of reflection/i, p:["Incident ray", "Reflected ray", "Normal", "Plane mirror"]},
 akisi_kamili:{neno:"total internal reflection", re:/total internal/i, p:["Incident ray", "Point of total internal reflection", "Reflected ray", "Glass"]},
 mpindo_mwanga:{neno:"refraction of light", re:/refraction/i, p:["Incident ray", "Refracted ray", "Emergent ray", "Normal", "Glass block"]},
 vifaa_vipimo:{neno:"vernier caliper and micrometer screw gauge", re:/vernier|micrometer/i, p:["Main scale", "Caliper jaws", "Thimble", "Micrometer frame"]},
 chupa_chai:{neno:"vacuum flask", re:/vacuum flask|thermos/i, p:["Stopper", "Vacuum", "Glass walls", "Liquid", "Support"]},
 utepe_metali:{neno:"bimetallic strip", re:/bimetal/i, p:["Clamp", "Upper metal", "Lower metal", "Heat source"]},
 presi_haidroliki:{neno:"hydraulic press", re:/hydraulic/i, p:["Small piston", "Large piston", "Liquid", "Load"]},
 pendulumu:{neno:"simple pendulum", re:/pendulum/i, p:["Support", "String", "Bob", "Direction of oscillation"]},
 spring_hooke:{neno:"Hooke's law experiment", re:/hooke|spiral spring/i, p:["Spring", "Ruler", "Weight", "Stand"]},
 mteremko:{neno:"forces on an inclined plane", re:/inclined plane/i, p:["Weight", "Normal reaction", "Force up the plane", "Plane surface"]},
 kengele_umeme:{neno:"electric bell", re:/electric bell/i, p:["Gong", "Hammer", "Electromagnet", "Armature", "Contact screw", "Switch"]},
 daraja_wheatstone:{neno:"Wheatstone bridge", re:/wheatstone/i, p:["Galvanometer", "Resistor", "Battery", "Switch"]},
 cro:{neno:"cathode ray tube", re:/cathode ray/i, p:["Electron gun", "Y-plates", "Screen"]},
 rektifaya_daraja:{neno:"bridge rectifier", re:/rectifi/i, p:["AC supply", "Diode", "Load resistor"]},
 mwendo_projectile:{neno:"projectile motion", re:/projectile/i, p:["Projectile", "Horizontal velocity component", "Vertical velocity component", "Highest point"]},
 archimedes:{neno:"Archimedes' principle", re:/archimedes|upthrust/i, p:["Spring balance", "Immersed object", "Water", "Displaced water"]},
 darubini:{neno:"telescope", re:/telescope/i, p:["Objective lens", "Eyepiece lens", "Focal point", "Incident rays"]},
 mpasuko_kiini:{neno:"nuclear fission", re:/fission/i, p:["Bombarding neutron", "Heavy nucleus", "Daughter nucleus", "Released neutron"]},
 elektrolisisi_maji:{neno:"electrolysis of water", re:/electrolysis/i, p:["Battery", "Switch", "Electrode", "Water"]},
 faneli_kutenganisha:{neno:"separating funnel", re:/separating funnel|immiscible/i, p:["Stopper", "Lighter liquid", "Heavier liquid", "Tap", "Beaker"]},
 kromatografia:{neno:"paper chromatography", re:/chromatograph/i, p:["Chromatography paper", "Starting spot", "Separated colours", "Solvent"]},
 usablimishaji:{neno:"sublimation", re:/sublimation/i, p:["Cotton wool", "Evaporating dish", "Solid mixture", "Burner"]},
 tanuri_chuma:{neno:"blast furnace", re:/blast furnace|extraction of iron/i, p:["Raw material inlet", "Hot air pipe", "Iron outlet", "Molten iron"]},
 uchujaji:{neno:"filtration", re:/filtration/i, p:["Glass rod", "Filter funnel", "Residue", "Filtrate", "Beaker"]},
 gesi_ndani_ya_maji:{neno:"dissolving a very soluble gas", re:/very soluble gas/i, p:["Gas flask", "Delivery tube", "Water"]},
 seli_galvanic:{neno:"electrochemical cell", re:/galvanic|voltaic|electrochemical/i, p:["Voltmeter", "Salt bridge", "Electrode", "Electrolyte solution"]},
 mtambo_kichocheo:{neno:"catalytic reactor", re:/catalytic|contact process/i, p:["Catalyst bed", "Cooler", "Liquid product", "Incoming gases"]},
 kupasha_mvuke:{neno:"heating on a water bath", re:/water bath|steam bath/i, p:["Evaporating dish", "Boiling water", "Wire gauze", "Burner"]},
 jedwali_elementi:{neno:"periodic table", re:/periodic table/i, p:["Group I (alkali metals)", "Noble gases", "Transition elements", "Lanthanides and actinides"]},
 mtambo_viwanda:{neno:"industrial reactor", re:/industrial (plant|reactor)/i, p:["Reaction vessel", "Pump", "Spray tower", "First chamber"]},
 sindano_gesi:{neno:"measuring gas volume with a syringe", re:/gas syringe|rate of reaction/i, p:["Dropping funnel", "Conical flask", "Gas syringe", "Stand"]},
 kutu:{neno:"rusting experiment", re:/rusting|corrosion/i, p:["Nail", "Stopper", "Drying agent", "Water"]},
 almasi_grafiti:{neno:"structures of carbon", re:/diamond|graphite|allotrop/i, p:["Diamond", "Graphite", "Carbon atom", "Weak forces between layers"]},
 kimiani_ioni:{neno:"ionic lattice", re:/ionic (lattice|bond|compound)/i, p:["Large ion", "Small ion", "Ionic bond"]},
 mnara_ukenekaji:{neno:"fractionating tower for crude oil", re:/crude oil|petroleum/i, p:["Furnace", "Fractionating tower", "Light fraction", "Heavy fraction"]},
 jaribio_gesi:{neno:"testing for a gas", re:/test(ing)? (for )?(a |the )?gas|lime ?water/i, p:["Reaction mixture", "Stopper", "Delivery tube", "Test liquid"]},
 usafishaji_maji:{neno:"water treatment", re:/water (treatment|purification)/i, p:["Screen", "Sedimentation tank", "Filtration tank", "Clean water tank"]},
 kalibu:{neno:"heating in a crucible", re:/crucible/i, p:["Lid", "Crucible", "Pipe-clay triangle", "Burner"]},
 desiketa_kinu:{neno:"desiccator, mortar and pestle", re:/desiccator|mortar/i, p:["Desiccator", "Drying agent", "Mortar", "Pestle"]},
 upepo_vipimo:{neno:"wind instruments", re:/wind (vane|instruments)|anemometer/i, p:["Wind vane", "Anemometer cups", "Post"]},
 kipimajoto_six:{neno:"maximum and minimum thermometer", re:/maximum and minimum|six'?s thermometer/i, p:["Bulb", "Index marker", "Mercury"]},
 kunjamano_ufa:{neno:"folded rocks and a rift valley", re:/folding|faulting|rift valley/i, p:["Anticline", "Syncline", "Rift valley", "Fault walls"]},
 dira:{neno:"compass", re:/\bcompass\b|Magnetic North/i, p:["North", "East", "South", "West"]},
 kontua:{neno:"contour map", re:/contour/i, p:["Hill top", "River", "Contour line"]},
 miamba_moto:{neno:"igneous rock features", re:/igneous|intrusive/i, p:["Laccolith", "Sill", "Dyke", "Batholith", "Volcano"]},
 mvua_frontal:{neno:"frontal rainfall", re:/frontal|cyclonic rain/i, p:["Warm air", "Cold air", "Clouds", "Rain", "Front"]},
 kaldera_hatua:{neno:"formation of a caldera", re:/formation of (a )?caldera/i, p:["Volcanic cone", "Magma chamber", "Caldera"]},
 jiwe_uyoga:{neno:"mushroom rock", re:/mushroom rock|wind erosion/i, p:["Hard rock cap", "Eroded neck", "Wind", "Sand"]},
 barafu_milima:{neno:"glacial mountain features", re:/glacia/i, p:["Pyramidal peak", "Tarn", "Arete", "Cirque"]},
 bonde_mto:{neno:"river valley", re:/river valley|flood ?plain/i, p:["River channel", "Flood plain", "Valley side", "Alluvium"]},
 ziwa_kreta:{neno:"caldera lake", re:/caldera lake|crater lake/i, p:["Caldera lake", "Small volcanic cone", "Caldera rim", "Fault"]},
 mmomonyoko_korongo:{neno:"gully erosion", re:/gull(y|ies)|soil erosion/i, p:["Gully", "Deposited material", "Trees (vegetation)", "Soil layers"]},
 mbambuko:{neno:"exfoliation of rock", re:/exfoliation/i, p:["Peeling layer", "Parent rock", "Crack"]},
 grafu_nishati:{neno:"reaction energy diagram", re:/activation energy|exothermic|endothermic/i, p:["Reactants", "Activation energy", "Products of exothermic reaction", "Products of endothermic reaction"]}
};
function maktaba(){
  if (window.MaktabaMichoro) return Promise.resolve();
  return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = 'maktaba-michoro.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}
function svg(m, parts){
  var W = m.upana, H = m.urefu, P = parts.length ? Math.round(W*0.14) : 0, k = Math.min(1400/(W+2*P), 1500/H), f = Math.round((W+2*P)/26), L = 'ABC';
  var s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+(W+2*P)+' '+H+'" width="'+Math.round((W+2*P)*k)+'" height="'+Math.round(H*k)+'"><rect width="100%" height="100%" fill="#fff"/><image x="'+P+'" y="0" width="'+W+'" height="'+H+'" href="'+m.src+'" xlink:href="'+m.src+'"/>';
  var last = {};
  parts.map(function(a,i){ return {a:a, l:L[i]}; }).sort(function(x,y){ return x.a[1]-y.a[1]; }).forEach(function(o){
    var right = o.a[0] >= .5, px = P + o.a[0]*W, py = o.a[1]*H, lx = right ? W+2*P-f*1.2 : f*1.2;
    var ly = Math.max(py, (last[right]||0) + f*2.2, f); last[right] = ly;
    s += '<line x1="'+lx+'" y1="'+ly+'" x2="'+px+'" y2="'+py+'" stroke="#000" stroke-width="3"/><circle cx="'+px+'" cy="'+py+'" r="6"/><circle cx="'+lx+'" cy="'+ly+'" r="'+f+'" fill="#fff" stroke="#000" stroke-width="3"/><text x="'+lx+'" y="'+(ly+f*0.38)+'" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="'+f+'">'+o.l+'</text>';
  });
  return s + '</svg>';
}
/* Somo linaruhusu michoro yake tu (somo la mchoro linatoka maktaba-michoro.js) */
function inaruhusiwa(k, somo, subject){
  var s = subject.toLowerCase();
  if (/jiografia|geography|maarifa ya jamii/.test(s)) return somo === 'Jiografia';
  if (/biolojia|biology|nutrition/.test(s)) return somo === 'Biolojia';
  if (/fizikia|physics/.test(s)) return somo === 'Fizikia';
  if (/kemia|chemistry/.test(s)) return somo === 'Kemia';
  if (/agriculture/.test(s)) return somo === 'Biolojia' || k === 'udongo_tabaka' || k === 'kipima_mvua';
  /* Sayansi: Biolojia, Fizikia, Kemia na chache za mazingira */
  return somo !== 'Jiografia' || /^(mzunguko_wa_maji|udongo_tabaka|mfumo_jua|kupatwa|kipima_mvua)$/.test(k);
}
/* Michoro iliyotumika karibuni inasubiri, ili isijirudie */
function zilizotumika(){ try { return JSON.parse(localStorage.getItem('mk_karibuni')) || []; } catch(e) { return []; } }
function kumbuka(k){ try { localStorage.setItem('mk_karibuni', JSON.stringify([k].concat(zilizotumika().filter(function(x){ return x !== k; })).slice(0, 30))); } catch(e) {} }
async function weka(exam, topics, subject){
  var en = /biology|physics|chemistry|geography|agriculture|human nutrition/i.test(subject);
  if (!en && !/sayansi|biolojia|fizikia|kemia|jiografia|maarifa ya jamii/i.test(subject)) return false;
  /* Mtihani wa Kiingereza unatumia michoro yenye tafsiri tu */
  var T = en ? EN : D;
  /* App inaamua yenyewe: inasoma mada NA maswali yaliyotungwa, inachukua mchoro unaotajwa zaidi */
  var zote = [topics];
  (exam.sections||[]).forEach(function(s){ (s.questions||[]).forEach(function(x){ zote.push(String(x.text||'')); }); });
  var urefuWa = function(k,t){ var x = T[k].re.exec(t), n = (T[k].neno||'').toLowerCase(), u = x ? x[0].length : 0; return n && t.toLowerCase().indexOf(n) >= 0 ? Math.max(u, n.length) : u; };
  var alama = function(k){ return zote.filter(function(t){ return urefuWa(k,t); }).length; };
  var upekee = function(k){ return Math.max.apply(null, zote.map(function(t){ return urefuWa(k,t); })); };
  await maktaba();
  var karibuni = zilizotumika();
  var umri = function(k){ var i = karibuni.indexOf(k); return i < 0 ? 999 : i; };
  var id = Object.keys(T).filter(function(k){ var m = window.MaktabaMichoro.pata(k); return m && inaruhusiwa(k, m.somo, subject) && alama(k); })
    .sort(function(a,b){ return umri(b) - umri(a) || alama(b) - alama(a) || upekee(b) - upekee(a); })[0];
  if (!id) return false;
  var sec = null, q = null;
  (exam.sections||[]).forEach(function(s){ (s.questions||[]).forEach(function(x){ if (parseFloat(x.marks) > 0 && (!D[id].tambua || parseFloat(x.marks) <= 3)) { sec = s; q = x; } }); });
  /* Sekondari: tumia swali la Section B kama lipo (si essay ya Section C) */
  if (en) (exam.sections||[]).forEach(function(s){ if (s.number === 'B') (s.questions||[]).forEach(function(x){ if (parseFloat(x.marks) > 0) { sec = s; q = x; } }); });
  if (!q) return false;
  await maktaba();
  var m = window.MaktabaMichoro.pata(id); if (!m) return false;
  var n = Math.min(3, Math.max(2, Math.round(q.marks) || 2));
  var nini = en ? '' : D[id].tambua ? m.jina.replace(/\s*\([^)]*\)/g, '') : D[id].nini, jina = String(T[id].neno||'').toLowerCase();
  /* Sehemu inayotajwa ndani ya swali haiulizwi, ili jibu lisionekane */
  var P = en ? EN[id].p.map(function(t,i){ return [D[id].p[i][0], D[id].p[i][1], t]; }) : D[id].p;
  var salama = nini ? [] : P.filter(function(p){ return (' '+jina+' ').indexOf(' '+p[2].toLowerCase().replace(/ *\(.*/,'')+' ') < 0; });
  var ficha = !nini && salama.length < 2;
  var parts = nini ? [] : (ficha ? P : salama).slice().sort(function(){ return Math.random()-0.5; }).slice(0, n);
  var names = parts.length === 2 ? 'A na B' : 'A, B na C', fid = 'mk_' + id + '_' + Date.now();
  q.text = D[id].tambua ? 'Chunguza mchoro ulio hapa chini, kisha taja kinachoonyeshwa.' : nini ? 'Chunguza mchoro ulio hapa chini, kisha taja janga linaloonyeshwa.' : 'Chunguza mchoro' + (ficha ? '' : ' wa ' + D[id].neno) + ' ulio hapa chini, kisha taja sehemu zilizoandikwa ' + names + '.';
  if (en) q.text = 'Study the diagram' + (ficha ? '' : ' of the ' + T[id].neno) + ' below, then name the parts labelled ' + (parts.length === 2 ? 'A and B' : 'A, B and C') + '.\n' + parts.map(function(p,i){ return 'ABC'[i] + ' ..............................................'; }).join('\n');
  kumbuka(id);
  exam.figs = exam.figs || {}; exam.figs[fid] = { id:fid, svg:svg(m, parts), model:null, title:en ? 'Diagram' : nini ? 'Mchoro' : m.jina };
  q.figs = [fid]; q.figOpt = {}; q.figOpt[fid] = { pos:'after', size: m.urefu > m.upana*1.6 ? 'l' : 'f' };
  exam.answerKey += (en ? '\n\nDIAGRAM QUESTION (Section ' + sec.number + ', Question ' + (q.roman||'') + ') - replaces the answer given above:\n' : '\n\nSWALI LA MCHORO (Sehemu ' + sec.number + ' ' + (q.roman||'') + ') - linachukua nafasi ya jibu lililoandikwa juu:\n') +
    (nini ? nini : parts.map(function(p,i){ return 'ABC'[i] + ' = ' + p[2]; }).join('\n'));
  return true;
}
function ujumbe(box, t){ var d = document.createElement('div'); d.className = 'mt-warn'; d.textContent = t; box.prepend(d); }window.MichoroMitihani = { D: D, EN: EN };
function unganisha(){
var prev = window.generateMitihani;
if (typeof prev !== 'function') return;
window.generateMitihani = async function(){
  var before = typeof examData !== 'undefined' ? examData : null;
  await prev.apply(this, arguments);
  if (typeof examData === 'undefined' || !examData || examData === before) return;
  try {
    var v = function(i){ return (document.getElementById(i)||{}).value || ''; };
    var warn = document.querySelector('#mt_output .mt-warn');
    var sw = /sayansi|jiografia|maarifa ya jamii|biolojia|fizikia|kemia|biology|physics|chemistry|geography|agriculture|nutrition/i.test(v('mt_subject'));
    var sawa = await weka(examData, v('mt_topics'), v('mt_subject'));
    if (sawa) renderExamEditor();
    var box = document.getElementById('mt_output');
    if (warn && sawa) box.prepend(warn);
    if (sw) ujumbe(box, sawa ? 'MCHORO: umewekwa kwenye mtihani (angalia marking scheme kujua ni swali gani).' : 'MCHORO: haukuwekwa; hakuna swali linalolingana na michoro iliyopo.');
  } catch(e) { ujumbe(document.getElementById('mt_output'), 'MCHORO: hitilafu - ' + (e && e.message || 'maktaba-michoro.js haikupatikana')); }
};
}
if (document.readyState === 'complete') unganisha(); else window.addEventListener('load', unganisha);
})();

