import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Award, 
  BookOpen, 
  CheckCircle2, 
  GraduationCap, 
  Printer, 
  ShieldCheck, 
  Users, 
  FileText, 
  ArrowRight, 
  Sliders, 
  PhoneCall, 
  Send, 
  ChevronRight,
  School as SchoolIcon,
  Check,
  Building,
  KeyRound,
  Lock,
  UserCheck,
  Smartphone,
  Sparkles,
  Globe
} from 'lucide-react';
import { ASYNEX_LOGO } from '../assets/logo';
import { NEPAL_PROVINCES } from '../utils/nepalProvinces';
import { saveDemoRequestToFirestore } from '../services/firebase';
import { store } from '../services/store';

const HP_I18N = {
  ne: {
    statutoryNotice: 'राष्ट्रिय पाठ्यक्रम प्रारूप २०७६ (CDC) मापदण्ड:',
    statutoryDesc: 'कक्षा १–५ को निरन्तर विद्यार्थी मूल्याङ्कन (CAS) तथा अक्षराङ्कन निर्देशिका २०७८ अनुरूप स्वचालित प्रणाली।',
    statutoryShort: 'कक्षा १–५ CAS मूल्याङ्कन',
    brandTitle: 'असाइनेक्स शिक्षा',
    brandSub: 'निरन्तर विद्यार्थी मूल्याङ्कन',
    navFeatures: 'विशेषताहरू',
    navDemo: 'कार्यप्रणाली (CAS Demo)',
    navRubric: 'मूल्याङ्कन तह (CDC)',
    navRoles: 'पोर्टलहरू',
    navPricing: 'शुल्क योजना',
    navContact: 'सम्पर्क',
    goToDashboard: 'ड्यासबोर्ड जानुहोस्',
    logout: 'लगआउट',
    portalLogin: 'पोर्टल लगइन (Sign In)',
    welcomeUser: (name: string, role: string) => `स्वागतम् ${name} (${role})`,
    openDashboardLink: 'ड्यासबोर्ड खोल्नुहोस् →',
    heroCdcBadge: 'नेपाल सरकार पाठ्यक्रम विकास केन्द्र (CDC) प्रारूप २०७६ अनुरूप',
    heroTitle: 'प्राथमिक तहको निरन्तर विद्यार्थी मूल्याङ्कन अब डिजिटल र सहज',
    heroSubtitle: 'कक्षा १ देखि ५ सम्मका सिकाइ उपलब्धि सूचकहरूको साप्ताहिक अभिलेखीकरण, उपचारात्मक शिक्षण (Remedial Tracking), र आधिकारिक द्विभाषीय A4 ग्रेड सिट सजिलै तयार गर्नुहोस्।',
    heroDashboardBtn: 'मेरो ड्यासबोर्ड प्रवेश गर्नुहोस्',
    heroLoginBtn: 'पोर्टल लगइन गर्नुहोस्',
    heroDemoBtn: 'विद्यालय डेमो बुकिङ',
    heroCalcBtn: 'स्वचालित क्यालकुलेटर हेर्नुहोस्',
    stat1Val: '१००%',
    stat1Title: 'CDC पाठ्यक्रम अनुरूप',
    stat1Desc: 'कक्षा १ देखि ५ का सबै विषय',
    stat2Val: 'तह १–४',
    stat2Title: '४-स्तर सक्षमता मापदण्ड',
    stat2Desc: 'विशिष्ट, दक्ष, आधारभूत, न्यून',
    stat3Val: 'उपचारात्मक',
    stat3Title: 'Remedial Tracking',
    stat3Desc: 'स्कोर स्वतः प्रतिस्थापन हुने',
    stat4Val: 'A4 PDF',
    stat4Title: 'आधिकारिक ग्रेड सिट',
    stat4Desc: 'लोगो र हस्ताक्षर सहित प्रिन्ट',
    calcBadge: 'Live Interactive Demonstrator',
    calcTitle: 'निरन्तर विद्यार्थी मूल्याङ्कन (CAS) कसरी स्वचालित हुन्छ?',
    calcDesc: 'तलका सिकाइ सूचकहरूमा शिक्षकले अङ्क (१ देखि ४) फेर्दा विद्यार्थीको प्रतिशत, अक्षर ग्रेड र स्तर तत्काल परिवर्तन भएको हेर्नुहोस्।',
    calcTotalLabel: 'कुल अङ्क (Total)',
    calcGradeLabel: 'अक्षर ग्रेड',
    calcSubjectTopic: 'विषय: गणित • कक्षा ४ (पाठ १: ज्यामिति - कोण र त्रिभुज)',
    calcInd1: '१. न्यून, सम र अधिक कोण पहिचान गरी चित्र बनाउन',
    calcInd2: '२. त्रिभुजका भित्री कोणहरूको योग १८०° हुने पुष्टि',
    calcInd3: '३. आयत र वर्गको परिमिति नाप गरी हिसाब गर्न',
    calcInd3Sub: '(उपचारात्मक शिक्षण पछि पुन: मूल्याङ्कन स्वतः प्रतिस्थापन)',
    calcInd3Improved: (val: number) => `स्तर: ${val}/४ (सुधारिएको)`,
    calcInd4: '४. कम्पासको सहायताले वृत्त कोर्न',
    calcLevelBtn: (lvl: number) => `तह ${lvl}`,
    calcLevelIndicator: (lvl: number) => `स्तर: ${lvl}/४`,
    calcFootnote: 'प्रणालीले स्वचालित रूपमा उपचारात्मक अङ्कलाई मुख्य गणनामा जोड्छ, जसले गर्दा कमजोर विद्यार्थीले पनि सुधारको अवसर पाउँछन्।',
    calcViewPortal: 'लगइन गरी पूर्ण प्रणाली हेर्नुहोस्',
    calcViewDashboard: 'ड्यासबोर्ड हेर्नुहोस्',
    featBadge: 'विशेषताहरू (Key Features)',
    featTitle: 'नेपाली विद्यालयहरूका सम्पूर्ण CAS आवश्यकता एकै थलोमा',
    featSubtitle: 'परम्परागत कागजी रजिष्टरको झन्झट अन्त्य गरी समय बचत र १००% शुद्धता प्रत्याभूति गर्नुहोस्।',
    feat1Title: '१००% राष्ट्रिय CDC पाठ्यक्रम अनुरूप',
    feat1Desc: 'कक्षा १ देखि ५ सम्मका सबै विषयका आधिकारिक सिकाइ सक्षमता र पाठ्यभार पूर्व-प्रविष्ट छन्।',
    feat2Title: 'उपचारात्मक शिक्षण (Remedial Tracking)',
    feat2Desc: 'तह १ वा २ मा रहेका विद्यार्थीहरूलाई स्वतः सुधार आवश्यक सूचीमा राखिन्छ। सुधार पछि अङ्क स्वतः प्रतिस्थापन हुन्छ।',
    feat3Title: 'आधिकारिक A4 सर्टिफिकेट र PDF प्रिन्ट',
    feat3Desc: 'विद्यालयको लोगो, छाप, शिक्षक र प्रअको हस्ताक्षर सहितको A4 सर्टिफिकेट प्रिन्ट तथा उच्च-रिजोल्युसन PDF तत्काल डाउनलोड।',
    feat4Title: 'मार्क एडिटिङ विन्डो नियन्त्रण',
    feat4Desc: 'प्रधानाध्यापकले त्रैमासिक परीक्षा अघि र पछि शिक्षकहरूले अङ्क फेर्न पाउने विन्डो एकै क्लिकमा बन्द वा खुला गर्न सक्नुहुन्छ।',
    feat5Title: 'एकमुष्ठ विद्यार्थी CSV आयात (Bulk CSV)',
    feat5Desc: 'सयौँ विद्यार्थीहरूको नाम, रोल नं., जन्ममिति र अभिभावकको फोन एक्सेल/CSV बाट ५ सेकेन्डमा आयात गर्नुहोस्।',
    feat6Title: 'द्विभाषीय तथा प्रदेशगत अनुकूलन',
    feat6Desc: 'नेपालका ७ वटै प्रदेश, जिल्ला र पालिका अनुसार विद्यालयको नाम नेपाली र अंग्रेजी दुवैमा प्रविष्ट गरी प्रयोग गर्न सकिन्छ।',
    rubricBadge: 'पाठ्यक्रम विकास केन्द्र मापदण्ड',
    rubricTitle: 'निरन्तर विद्यार्थी मूल्याङ्कन (CAS) का ४ स्तरहरू',
    rubricDesc: 'शिक्षा, विज्ञान तथा प्रविधि मन्त्रालयले तोकेको विद्यार्थी उपलब्धि मापन निर्देशिका',
    rubricLvl4Name: 'विशिष्ट (Advanced)',
    rubricLvl4Desc: 'विद्यार्थीले तोकिएको सिकाइ उपलब्धि पूर्ण र उत्कृष्ट रूपमा हासिल गरेको।',
    rubricLvl4Grade: 'अक्षर ग्रेड: A+ (GPA 4.0)',
    rubricLvl3Name: 'दक्ष (Proficient)',
    rubricLvl3Desc: 'अधिकांश सक्षमता सूचकहरू सन्तोषजनक र स्वतन्त्र रूपमा प्रदर्शन गर्न सक्ने।',
    rubricLvl3Grade: 'अक्षर ग्रेड: A, B+ (GPA 3.2 - 3.6)',
    rubricLvl2Name: 'आधारभूत (Basic)',
    rubricLvl2Desc: 'सामान्य सहयोगमा आधारभूत उपलब्धि हासिल गर्न सक्ने तर थप अभ्यास आवश्यक।',
    rubricLvl2Grade: 'अक्षर ग्रेड: B, C+ (GPA 2.4 - 2.8)',
    rubricLvl1Name: 'न्यून (Below Basic)',
    rubricLvl1Desc: 'उपलब्धि न्यून रहेको र उपचारात्मक शिक्षण अनिवार्य गरिएको।',
    rubricLvl1Grade: 'अक्षर ग्रेड: D, NG (सुधार अनिवार्य)',
    rolesBadge: 'Role-Based Experiences',
    rolesTitle: 'प्रत्येक प्रयोगकर्ताका लागि छुट्टाछुट्टै समर्पित पोर्टल',
    rolesSubtitle: 'प्रअ, विषय शिक्षक, अभिभावक र प्रशासकका लागि विशेष इन्टरफेस',
    rolePrincipalTab: 'प्रधानाध्यापक (Principal)',
    roleTeacherTab: 'विषय शिक्षक (Teacher)',
    roleParentTab: 'अभिभावक (Parent / Student)',
    roleAdminTab: 'असाइनेक्स एडमिन (Superadmin)',
    princTitle: 'विद्यालय नेतृत्व र गुणस्तर नियन्त्रण कन्सोल',
    princDesc: 'शिक्षकहरूको कक्षा व्यवस्थापन, मार्क एडिटिङ विन्डो नियन्त्रण, विद्यार्थीहरूको प्रगति विश्लेषण र एकमुष्ठ A4 ग्रेड सिट प्रकाशन गर्नुहोस्।',
    princP1: 'शिक्षक तथा विद्यार्थीहरूको खाता सिर्जना तथा पासवर्ड व्यवस्थापन',
    princP2: 'त्रैमासिक मूल्याङ्कन विन्डो लक/अनलक (Marking Window Control)',
    princP3: 'विद्यालयको नाम, प्रदेश, पालिका र लोगो सम्पादन',
    princOpenBtn: 'प्रधानाध्यापक पोर्टल खोल्नुहोस्',
    princCardHeader: 'प्रधानाध्यापक ड्यासबोर्ड झलक',
    princCardTotal: 'कुल विद्यार्थी',
    princCardTotalVal: 'सक्रिय अभिलेख',
    princCardRemedial: 'उपचारात्मक सूची',
    princCardRemedialVal: 'स्वचालित अनुगमन',
    princCardNote: 'प्रधानाध्यापकले जुनसुकै कक्षा र विषयको अङ्कतालिका प्रत्यक्ष हेर्न र एकै क्लिकमा आधिकारिक A4 ग्रेड सिट छाप्न सक्नुहुन्छ।',
    teachTitle: 'कक्षाकोठामै मोबाइलबाट सहज अङ्क प्रविष्टि',
    teachDesc: 'शिक्षकले कक्षामा पढाउँदा पढाउँदै मोबाइल वा ल्यापटपबाट विद्यार्थीको सिकाइ स्तर (१ देखि ४) दर्ता गर्न सक्नुहुन्छ।',
    teachP1: 'पाठ्यक्रम अनुसार प्रत्येक पाठको सिकाइ सूचकमा अङ्कन',
    teachP2: 'कमजोर देखिएका विद्यार्थीहरूको उपचारात्मक शिक्षण (Remedial Tracking)',
    teachOpenBtn: 'शिक्षक पोर्टल खोल्नुहोस्',
    teachCardHeader: 'शिक्षक अङ्कन इन्टरफेस झलक',
    teachCardRow1: 'पाठ १: ज्यामिति • कोण नाप',
    teachCardRow1Val: 'तह ३ (दक्ष)',
    teachCardRow2: 'पाठ २: संख्या ज्ञान • जोड घटाउ',
    teachCardRow2Val: 'तह २ (उपचारात्मक आवश्यक)',
    parentTitle: 'अभिभावकका लागि पारदर्शी र प्रत्यक्ष जानकारी',
    parentDesc: 'आफ्नो सन्तानले कुन पाठमा कस्तो सिकिरहेको छ, कुन विषयमा सुधार आवश्यक छ भनी आफ्नै मोबाइलबाट हेर्न र विद्यालयको सूचना प्राप्त गर्न सक्नुहुन्छ।',
    parentP1: 'घरमै बसी आधिकारिक त्रैमासिक तथा वार्षिक A4 रिपोर्ट कार्ड डाउनलोड',
    parentP2: 'शिक्षक तथा प्रधानाध्यापकसँग सीधा सन्देश संवाद',
    parentOpenBtn: 'अभिभावक पोर्टल खोल्नुहोस्',
    parentCardHeader: 'अभिभावक मोबाइल भ्यू झलक',
    parentCardTerm: 'पहिलो त्रैमासिक मूल्याङ्कन',
    parentCardGpa: 'GPA 3.6 (A)',
    parentCardGradeText: 'दक्ष (Proficient)',
    adminTitle: 'केन्द्रीय विद्यालय दर्ता तथा सुपरभिजन',
    adminDesc: 'नयाँ विद्यालय दर्ता, सदस्यता व्यवस्थापन, आधिकारिक CDC पाठ्यक्रम प्रकाशन र स्थानीय तह स्तरीय प्राविधिक सहयोग सञ्चालन गर्नुहोस्।',
    adminP1: 'नयाँ विद्यालय दर्ता र प्रधानाध्यापकको लगइन खाता सिर्जना',
    adminP2: 'पाठ्यक्रम विकास केन्द्रको नयाँ संस्करण प्रकाशन (Syllabus Studio)',
    adminOpenBtn: 'एडमिन कन्सोल खोल्नुहोस्',
    adminCardHeader: 'केन्द्रीय सुपरभिजन ड्यासबोर्ड',
    adminCardRow1: 'दर्ता भएका विद्यालयहरू',
    adminCardRow1Val: '१ विद्यालय (पाइलट)',
    adminCardRow2: 'प्रकाशन स्थिति',
    adminCardRow2Val: 'CDC २०७६ सक्रिय',
    pricingBadge: 'Subscription Plans',
    pricingTitle: 'सुलभ तथा पारदर्शी विद्यालय सदस्यता योजनाहरू',
    pricingSubtitle: 'विद्यालयको विद्यार्थी संख्या र आवश्यकता अनुसार उपयुक्त योजना छनौट गर्नुहोस्।',
    plan1Name: 'आधारभूत तह (Basic)',
    plan1Target: 'साना प्राथमिक विद्यालयका लागि',
    plan1Price: 'रू. ९,९९९',
    plan1Period: '/ वार्षिक',
    plan1F1: '१५० सम्म विद्यार्थी संख्या',
    plan1F2: 'CDC कक्षा १–५ पाठ्यक्रम',
    plan1F3: 'स्वचालित ४-स्तर ग्रेड गणना',
    plan1F4: 'A4 रिपोर्ट कार्ड प्रिन्ट',
    plan1Btn: 'योजना छनौट गर्नुहोस्',
    plan2Badge: 'धेरै रुचाइएको (Most Popular)',
    plan2Name: 'मानक विद्यालय (Standard)',
    plan2Target: 'मध्यम तथा ठूला विद्यालयका लागि',
    plan2Price: 'रू. १९,९९९',
    plan2Period: '/ वार्षिक',
    plan2F1: '५०० सम्म विद्यार्थी संख्या',
    plan2F2: 'सबै प्राथमिक विषयहरू तथा CDC पाठ्यक्रम',
    plan2F3: 'उपचारात्मक शिक्षण स्वचालित व्यवस्थापन',
    plan2F4: 'एकमुष्ठ CSV आयात र क्रेडेंसियल व्यवस्थापन',
    plan2F5: 'विद्यालयको आफ्नै लोगो तथा छाप सहित PDF',
    plan2Btn: 'यो योजना सुरु गर्नुहोस्',
    plan3Name: 'नगरपालिका / संस्थागत (Enterprise)',
    plan3Target: 'पालिका तथा विद्यालय समूहका लागि',
    plan3Price: 'सम्पर्क गर्नुहोस्',
    plan3Period: '/ अनुकूलित',
    plan3F1: 'असीमित विद्यालय र विद्यार्थी संख्या',
    plan3F2: 'पालिका शिक्षा शाखा केन्द्रीय अनुगमन ड्यासबोर्ड',
    plan3F3: 'आधिकारिक सबडोमेन र EMIS इन्टिग्रेसन',
    plan3F4: 'प्रत्यक्ष शिक्षक कार्यशाला तालिम तथा सहायता',
    plan3Btn: 'प्रस्ताव अनुरोध गर्नुहोस्',
    contactBadge: 'Get in Touch',
    contactTitle: 'तपाईंको विद्यालयमा असाइनेक्स शिक्षा सुरु गर्नुहोस्',
    contactSubtitle: 'हाम्रो प्राविधिक टोलीले विद्यालयको सम्पूर्ण तथ्याङ्क व्यवस्थापन, शिक्षक तालिम र सफ्टवेयर सेटअपमा पूर्ण सहयोग प्रदान गर्दछ।',
    contactLocation: 'असाइनेक्स ग्रुप, बर्दघाट, नेपाल (Bardaghat, Nepal)',
    formHeader: 'निःशुल्क विद्यालय डेमो अनुरोध गर्नुहोस्',
    formSchoolLabel: 'विद्यालयको नाम',
    formSchoolPl: 'उदा: श्री सरस्वती आधारभूत विद्यालय',
    formContactLabel: 'सम्पर्क व्यक्ति',
    formContactPl: 'उदा: दमयन्ती शर्मा / रञ्जित कुर्मी',
    formPhoneLabel: 'सम्पर्क फोन / मोबाइल नं.',
    formEmailLabel: 'इमेल (Email - ऐच्छिक)',
    formEmailPl: 'school@edu.np वा gmail.com',
    formProvinceLabel: 'प्रदेश (Province)',
    formMunicipalityLabel: 'नगरपालिका / गाउँपालिका',
    formMunicipalityPl: 'उदा: टोखा नगरपालिका / बर्दघाट नगरपालिका',
    formStudentsLabel: 'अनुमानित विद्यार्थी सङ्ख्या (Student Count)',
    formStudentsOpt1: '१५० भन्दा कम विद्यार्थी (Under 150)',
    formStudentsOpt2: '१५० – ३०० विद्यार्थी (150-300)',
    formStudentsOpt3: '३०० – ६०० विद्यार्थी (300-600)',
    formStudentsOpt4: '६०० भन्दा बढी विद्यार्थी (600+)',
    formMsgLabel: 'सन्देश वा विशेष जिज्ञासा (Message / Inquiry - ऐच्छिक)',
    formMsgPl: 'उदा: हामी हाम्रो विद्यालयमा CAS प्रणाली लागू गर्न डेमो, सेटअप र शुल्क विवरण बुझ्न चाहन्छौं...',
    formSubmitBtn: 'डेमो तथा परामर्श अनुरोध पठाउनुहोस्',
    formThanksTitle: 'धन्यवाद! अनुरोध प्राप्त भयो।',
    formThanksDesc: 'हाम्रो प्रतिनिधिले २४ घण्टाभित्र सम्पर्क गरी निःशुल्क अनलाइन डेमो तथा परामर्श उपलब्ध गराउनुहुनेछ।',
    footerBrand: 'असाइनेक्स शिक्षा (Asynex Siksha CAS)',
    footerLocation: 'A product of Asynex Group • Bardaghat, Nepal',
    footerCdcLine: 'नेपाल सरकार शिक्षा, विज्ञान तथा प्रविधि मन्त्रालय पाठ्यक्रम विकास केन्द्र (CDC) मापदण्ड अनुरूप।',
    footerCopyright: '© २०८१ Asynex Group. All rights reserved.',
  },
  en: {
    statutoryNotice: 'National Curriculum Framework 2076 (CDC):',
    statutoryDesc: 'Automated Continuous Assessment System (CAS) for Grades 1–5.',
    statutoryShort: 'Grades 1–5 CAS Assessment',
    brandTitle: 'A. S.',
    brandSub: 'CAS Primary',
    navFeatures: 'Features',
    navDemo: 'CAS Demo',
    navRubric: 'CDC Rubrics',
    navRoles: 'Portals',
    navPricing: 'Pricing',
    navContact: 'Contact',
    goToDashboard: 'Dashboard',
    logout: 'Log Out',
    portalLogin: 'Sign In',
    welcomeUser: (name: string, role: string) => `Welcome ${name} (${role})`,
    openDashboardLink: 'Open Dashboard →',
    heroCdcBadge: 'Compliant with Government of Nepal CDC Framework 2076',
    heroTitle: 'Primary Continuous Assessment (CAS) Made Digital & Effortless',
    heroSubtitle: 'Track Grade 1–5 learning indicators weekly, record automatic remedial interventions, and generate official bilingual A4 grade sheets without manual math.',
    heroDashboardBtn: 'Enter My Dashboard',
    heroLoginBtn: 'Sign In to Portal',
    heroDemoBtn: 'Book School Demo',
    heroCalcBtn: 'View Auto Calculator',
    stat1Val: '100%',
    stat1Title: 'CDC Curriculum Aligned',
    stat1Desc: 'All subjects from Grades 1 to 5',
    stat2Val: 'Levels 1–4',
    stat2Title: '4-Tier Rubric Benchmarks',
    stat2Desc: 'Advanced, Proficient, Basic, Below Basic',
    stat3Val: 'Remedial',
    stat3Title: 'Remedial Tracking',
    stat3Desc: 'Automatic score replacement',
    stat4Val: 'A4 PDF',
    stat4Title: 'Official Grade Sheets',
    stat4Desc: 'Printed with logo & signatures',
    calcBadge: 'Live Interactive Demonstrator',
    calcTitle: 'How is Continuous Assessment (CAS) Automated?',
    calcDesc: 'Adjust the teacher ratings (Level 1 to 4) below to watch percentage, letter grade, and achievement tier calculate instantly.',
    calcTotalLabel: 'Total Score',
    calcGradeLabel: 'Letter Grade',
    calcSubjectTopic: 'Subject: Mathematics • Grade 4 (Chapter 1: Geometry - Angles & Triangles)',
    calcInd1: '1. Identify and sketch acute, right, and obtuse angles',
    calcInd2: '2. Verify that interior angles of a triangle sum to 180°',
    calcInd3: '3. Measure and calculate perimeter of rectangles and squares',
    calcInd3Sub: '(Re-assessed and automatically replaced after teacher remedial support)',
    calcInd3Improved: (val: number) => `Level: ${val}/4 (Improved)`,
    calcInd4: '4. Construct accurate circles using a compass',
    calcLevelBtn: (lvl: number) => `Level ${lvl}`,
    calcLevelIndicator: (lvl: number) => `Level: ${lvl}/4`,
    calcFootnote: 'The system automatically includes the improved remedial rating in calculation, ensuring struggling students get second chances.',
    calcViewPortal: 'Sign in to explore full platform',
    calcViewDashboard: 'View Dashboard',
    featBadge: 'Key Features',
    featTitle: 'Everything Nepali Primary Schools Need for CAS in One Place',
    featSubtitle: 'End the hassle of physical paper registers and guarantee 100% mathematical accuracy.',
    feat1Title: '100% National CDC Curriculum Aligned',
    feat1Desc: 'Pre-loaded with official learning competencies and credit hours for all subjects across Grades 1 to 5.',
    feat2Title: 'Audited Remedial Tracking',
    feat2Desc: 'Students scoring Level 1 or 2 are flagged for intervention. Improved scores replace old marks automatically.',
    feat3Title: 'Official A4 Report Cards & PDF Print',
    feat3Desc: 'Download high-resolution print-ready certificates complete with school seal, logo, and authorized signatures.',
    feat4Title: 'Mark Editing Window Control',
    feat4Desc: 'Principals can lock or unlock teacher mark entries with one click before or after terminal reviews.',
    feat5Title: 'Bulk Student CSV Upload',
    feat5Desc: 'Import hundreds of students with roll numbers, dates of birth, and guardian contacts in under 5 seconds.',
    feat6Title: 'Bilingual & Province Customization',
    feat6Desc: 'Tailored for all 7 provinces, districts, and municipalities with seamless English and Nepali toggling.',
    rubricBadge: 'Curriculum Development Centre Standards',
    rubricTitle: 'The 4 Levels of Continuous Assessment (CAS)',
    rubricDesc: 'Student achievement measurement directives mandated by Ministry of Education, Science & Technology',
    rubricLvl4Name: 'Advanced (विशिष्ट)',
    rubricLvl4Desc: 'Student has achieved the prescribed learning outcome completely and exceptionally.',
    rubricLvl4Grade: 'Letter Grade: A+ (GPA 4.0)',
    rubricLvl3Name: 'Proficient (दक्ष)',
    rubricLvl3Desc: 'Demonstrates most competency indicators independently and satisfactorily.',
    rubricLvl3Grade: 'Letter Grade: A, B+ (GPA 3.2 - 3.6)',
    rubricLvl2Name: 'Basic (आधारभूत)',
    rubricLvl2Desc: 'Can achieve basic outcomes with standard guidance but requires continued practice.',
    rubricLvl2Grade: 'Letter Grade: B, C+ (GPA 2.4 - 2.8)',
    rubricLvl1Name: 'Below Basic (न्यून)',
    rubricLvl1Desc: 'Achievement is below benchmark; remedial intervention is mandatory.',
    rubricLvl1Grade: 'Letter Grade: D, NG (Mandatory Support)',
    rolesBadge: 'Role-Based Experiences',
    rolesTitle: 'Dedicated Portals for Every School Stakeholder',
    rolesSubtitle: 'Customized interfaces designed specifically for Principals, Teachers, Parents, and Admins',
    rolePrincipalTab: 'School Principal',
    roleTeacherTab: 'Subject Teacher',
    roleParentTab: 'Parent & Student',
    roleAdminTab: 'Asynex Superadmin',
    princTitle: 'School Leadership & Academic Control Console',
    princDesc: 'Manage teacher assignments, control mark editing windows, monitor student performance, and issue batch A4 grade sheets.',
    princP1: 'Teacher and student account provisioning and password resets',
    princP2: 'Terminal assessment window locking and unlocking',
    princP3: 'School branding, municipality, province, and logo personalization',
    princOpenBtn: 'Open Principal Portal',
    princCardHeader: 'Principal Dashboard Preview',
    princCardTotal: 'Total Students',
    princCardTotalVal: 'Active Records',
    princCardRemedial: 'Remedial Watchlist',
    princCardRemedialVal: 'Auto Monitored',
    princCardNote: 'Principals can inspect mark sheets across any grade and subject and print official CDC grade sheets in one click.',
    teachTitle: 'Effortless In-Class Touch Grading from Mobile',
    teachDesc: 'Teachers can record student learning levels (1 to 4) live in the classroom from their mobile phone or laptop.',
    teachP1: 'Curriculum-aligned grading on each chapter learning indicator',
    teachP2: 'Automatic remedial tracking and re-assessment workflow',
    teachOpenBtn: 'Open Teacher Portal',
    teachCardHeader: 'Teacher Marking Interface Preview',
    teachCardRow1: 'Chapter 1: Geometry • Angles Measurement',
    teachCardRow1Val: 'Level 3 (Proficient)',
    teachCardRow2: 'Chapter 2: Number Sense • Addition & Subtraction',
    teachCardRow2Val: 'Level 2 (Remedial Needed)',
    parentTitle: 'Transparent, Real-Time Insights for Parents',
    parentDesc: 'Parents can see which chapters their child excels in, where they need extra help, and receive school notices directly on their mobile phone.',
    parentP1: 'Download official terminal and annual A4 report cards from home',
    parentP2: 'Direct communication channel with teachers and principal',
    parentOpenBtn: 'Open Parent Portal',
    parentCardHeader: 'Parent Mobile View Preview',
    parentCardTerm: 'First Terminal Evaluation',
    parentCardGpa: 'GPA 3.6 (A)',
    parentCardGradeText: 'Proficient (दक्ष)',
    adminTitle: 'Central Platform Administration & Supervision',
    adminDesc: 'Onboard new schools, manage subscriptions, publish official CDC syllabus updates, and provide municipality-level support.',
    adminP1: 'New school registration and instant Principal account credentialing',
    adminP2: 'Publish and distribute official national CDC curriculum revisions (Syllabus Studio)',
    adminOpenBtn: 'Open Admin Console',
    adminCardHeader: 'Central Supervision Dashboard',
    adminCardRow1: 'Registered Schools',
    adminCardRow1Val: '1 School (Pilot)',
    adminCardRow2: 'Publishing Status',
    adminCardRow2Val: 'CDC 2076 Active',
    pricingBadge: 'Subscription Plans',
    pricingTitle: 'Transparent & Affordable School Licensing',
    pricingSubtitle: 'Choose the optimal annual plan matching your school enrollment and academic goals.',
    plan1Name: 'Basic Primary Plan',
    plan1Target: 'For small community primary schools',
    plan1Price: 'Rs. 9,999',
    plan1Period: '/ year',
    plan1F1: 'Up to 150 students enrolled',
    plan1F2: 'Official CDC Grades 1–5 curriculum',
    plan1F3: 'Automated 4-level CAS calculations',
    plan1F4: 'A4 official grade sheet printing',
    plan1Btn: 'Choose Basic Plan',
    plan2Badge: 'MOST POPULAR',
    plan2Name: 'Standard School Plan',
    plan2Target: 'For mid-sized and large primary schools',
    plan2Price: 'Rs. 19,999',
    plan2Period: '/ year',
    plan2F1: 'Up to 500 students enrolled',
    plan2F2: 'All primary subjects & CDC syllabi',
    plan2F3: 'Audited remedial intervention tracking',
    plan2F4: 'Bulk CSV student import & credential management',
    plan2F5: 'Custom school crest, seal & signature integration',
    plan2Btn: 'Get Started with Standard',
    plan3Name: 'Enterprise / Municipality',
    plan3Target: 'For municipal clusters & institutional networks',
    plan3Price: 'Contact Us',
    plan3Period: '/ custom',
    plan3F1: 'Unlimited schools and students',
    plan3F2: 'Central municipal education branch analytics dashboard',
    plan3F3: 'Custom subdomains and EMIS data integration',
    plan3F4: 'Dedicated teacher workshops & on-site training support',
    plan3Btn: 'Request Custom Proposal',
    contactBadge: 'Get in Touch',
    contactTitle: 'Implement Asynex Siksha at Your School',
    contactSubtitle: 'Our technical team in Bardaghat provides complete school data setup, teacher orientation, and continuous software support.',
    contactLocation: 'Asynex Group, Bardaghat, Nepal',
    formHeader: 'Request a Free School Demonstration',
    formSchoolLabel: 'School Name',
    formSchoolPl: 'e.g. Shree Saraswati Basic School',
    formContactLabel: 'Contact Person',
    formContactPl: 'e.g. Principal / Academic In-charge',
    formPhoneLabel: 'Contact Phone / Mobile No.',
    formEmailLabel: 'Email Address (Optional)',
    formEmailPl: 'school@edu.np or gmail.com',
    formProvinceLabel: 'Province',
    formMunicipalityLabel: 'Municipality / Rural Municipality',
    formMunicipalityPl: 'e.g. Tokha Municipality / Bardaghat Municipality',
    formStudentsLabel: 'Estimated Student Enrollment',
    formStudentsOpt1: 'Under 150 students',
    formStudentsOpt2: '150 – 300 students',
    formStudentsOpt3: '300 – 600 students',
    formStudentsOpt4: '600+ students',
    formMsgLabel: 'Message or Special Inquiry (Optional)',
    formMsgPl: 'e.g. We would like to implement CAS for Grades 1-5 and request an online demo and fee quotation...',
    formSubmitBtn: 'Send Demo & Consultation Request',
    formThanksTitle: 'Thank You! Request Received.',
    formThanksDesc: 'Our team will contact you within 24 hours to schedule your free online demonstration.',
    footerBrand: 'Asynex Siksha (CAS Platform)',
    footerLocation: 'A product of Asynex Group • Bardaghat, Nepal',
    footerCdcLine: 'Compliant with Government of Nepal Ministry of Education & CDC continuous assessment standards.',
    footerCopyright: '© 2081 Asynex Group. All rights reserved.',
  }
};

export const Homepage: React.FC = () => {
  const { 
    currentUser, 
    logout, 
    lang, 
    setLang, 
    setCurrentView 
  } = useApp();

  const isNe = lang === 'ne';
  const ht = HP_I18N[isNe ? 'ne' : 'en'];

  // Interactive Live Calculator demo state on Homepage
  const [demoRatings, setDemoRatings] = useState<{ [key: string]: number }>({
    'ind-1': 3,
    'ind-2': 4,
    'ind-3': 2, // Basic (needs remedial)
    'ind-4': 3,
  });
  const [demoRemedial, setDemoRemedial] = useState<{ [key: string]: number }>({
    'ind-3': 3, // Remedial replaced to 3
  });

  // Calculate live score in hero
  const effectiveScores = Object.keys(demoRatings).map((key) => 
    demoRemedial[key] !== undefined ? demoRemedial[key] : demoRatings[key]
  );
  const totalScore = effectiveScores.reduce((a, b) => a + b, 0);
  const maxScore = effectiveScores.length * 4;
  const percentage = Math.round((totalScore / maxScore) * 100);
  const gpa = Number(((percentage / 100) * 4).toFixed(2));
  const gradeLetter = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : 'C+';
  const levelText = isNe
    ? (percentage >= 90 ? 'तह ४ (विशिष्ट / Advanced)' : percentage >= 70 ? 'तह ३ (दक्ष / Proficient)' : percentage >= 40 ? 'तह २ (आधारभूत / Basic)' : 'तह १ (न्यून / Below Basic)')
    : (percentage >= 90 ? 'Level 4 (Advanced)' : percentage >= 70 ? 'Level 3 (Proficient)' : percentage >= 40 ? 'Level 2 (Basic)' : 'Level 1 (Below Basic)');

  // Role showcase tab state
  const [activeRoleTab, setActiveRoleTab] = useState<'principal' | 'teacher' | 'parent' | 'admin'>('principal');

  // Demo Request form state
  const [demoForm, setDemoForm] = useState({
    schoolName: '',
    contactPerson: '',
    phone: '',
    email: '',
    province: 'Bagmati Province',
    municipality: '',
    studentCount: '150-300',
    message: '',
  });
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDemoSubmitted(true);
    // Route directly to Asynex Superadmin
    store.addContactMessage({
      schoolName: demoForm.schoolName,
      contactPerson: demoForm.contactPerson,
      phone: demoForm.phone,
      email: demoForm.email || undefined,
      province: demoForm.province,
      municipality: demoForm.municipality,
      studentCount: demoForm.studentCount,
      message: demoForm.message || undefined,
    });
    // Cloud Firestore fallback
    saveDemoRequestToFirestore(demoForm);
    setTimeout(() => {
      setDemoSubmitted(false);
      setDemoForm({
        schoolName: '',
        contactPerson: '',
        phone: '',
        email: '',
        province: 'Bagmati Province',
        municipality: '',
        studentCount: '150-300',
        message: '',
      });
    }, 4500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-slate-900 selection:text-white">
      
      {/* TOP STATUTORY BANNER */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 text-center flex items-center justify-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span className="font-semibold text-white">{ht.statutoryNotice}</span>
        <span className="hidden sm:inline">{ht.statutoryDesc}</span>
        <span className="sm:hidden">{ht.statutoryShort}</span>
      </div>

      {/* NAVIGATION BAR */}
      <nav className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Name */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shadow-2xs flex-shrink-0 group-hover:border-slate-300 transition-colors">
              <img src={ASYNEX_LOGO} alt="Asynex Siksha Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900 group-hover:text-slate-700 transition-colors">
                {isNe ? 'असाइनेक्स शिक्षा' : 'A. S.'}
              </span>
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                CAS 1-5
              </span>
            </div>
          </div>

          {/* Nav Links (Desktop) */}
          <div className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">{ht.navFeatures}</a>
            <a href="#demo-calculator" className="hover:text-slate-900 transition-colors">{ht.navDemo}</a>
            <a href="#rubric" className="hover:text-slate-900 transition-colors">{ht.navRubric}</a>
            <a href="#roles" className="hover:text-slate-900 transition-colors">{ht.navRoles}</a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">{ht.navPricing}</a>
            <a href="#contact" className="hover:text-slate-900 transition-colors">{ht.navContact}</a>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'ne' ? 'en' : 'ne')}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs flex items-center gap-1.5"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{lang === 'ne' ? 'English' : 'नेपाली'}</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentView('portal')}
                  className="h-9 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{ht.goToDashboard}</span>
                </button>
                <button
                  onClick={logout}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs transition-colors"
                  title="Log out"
                >
                  {ht.logout}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentView('login')}
                className="h-9 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium shadow-xs transition-colors flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{ht.portalLogin}</span>
              </button>
            )}
          </div>

        </div>
      </nav>

      {/* Logged In Status Banner */}
      {currentUser && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                {ht.welcomeUser(currentUser.name, currentUser.role)}
              </span>
            </div>
            <button
              onClick={() => setCurrentView('portal')}
              className="text-xs font-semibold text-emerald-800 hover:underline flex items-center gap-1"
            >
              {ht.openDashboardLink}
            </button>
          </div>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="pt-16 sm:pt-20 pb-16 px-4 sm:px-6 max-w-6xl mx-auto w-full text-center">
        
        {/* CDC Standard Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>{ht.heroCdcBadge}</span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
          {ht.heroTitle}
        </h1>

        <p className="mt-5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {ht.heroSubtitle}
        </p>

        {/* Hero CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-8">
          {currentUser ? (
            <button
              onClick={() => setCurrentView('portal')}
              className="w-full sm:w-auto h-11 px-6 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>{ht.heroDashboardBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                onClick={() => setCurrentView('login')}
                className="w-full sm:w-auto h-11 px-6 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>{ht.heroLoginBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#contact"
                className="w-full sm:w-auto h-11 px-5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium text-xs sm:text-sm shadow-2xs transition-colors flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-4 h-4 text-slate-500" />
                <span>{ht.heroDemoBtn}</span>
              </a>
            </>
          )}

          <a
            href="#demo-calculator"
            className="w-full sm:w-auto h-11 px-5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium text-xs sm:text-sm shadow-2xs transition-colors flex items-center justify-center gap-2"
          >
            <Sliders className="w-4 h-4 text-slate-500" />
            <span>{ht.heroCalcBtn}</span>
          </a>
        </div>

        {/* Minimalist Key Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-14 max-w-4xl mx-auto text-left">
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-bold text-slate-900">{ht.stat1Val}</div>
            <div className="text-xs font-semibold text-slate-700 mt-1">{ht.stat1Title}</div>
            <div className="text-[11px] text-slate-500">{ht.stat1Desc}</div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-bold text-slate-900">{ht.stat2Val}</div>
            <div className="text-xs font-semibold text-slate-700 mt-1">{ht.stat2Title}</div>
            <div className="text-[11px] text-slate-500">{ht.stat2Desc}</div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-bold text-slate-900">{ht.stat3Val}</div>
            <div className="text-xs font-semibold text-slate-700 mt-1">{ht.stat3Title}</div>
            <div className="text-[11px] text-slate-500">{ht.stat3Desc}</div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-bold text-slate-900">{ht.stat4Val}</div>
            <div className="text-xs font-semibold text-slate-700 mt-1">{ht.stat4Title}</div>
            <div className="text-[11px] text-slate-500">{ht.stat4Desc}</div>
          </div>
        </div>

      </section>

      {/* INTERACTIVE CAS CALCULATOR SHOWCASE */}
      <section id="demo-calculator" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                <Sliders className="w-3.5 h-3.5 text-slate-500" />
                <span>{ht.calcBadge}</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {ht.calcTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {ht.calcDesc}
              </p>
            </div>

            {/* Live Score Output Plaque */}
            <div className="p-4 rounded-xl bg-slate-900 text-white shadow-xs flex items-center justify-between gap-6 min-w-[280px]">
              <div>
                <div className="text-[11px] uppercase font-medium text-slate-400">{ht.calcTotalLabel}</div>
                <div className="text-2xl font-bold text-white mt-0.5">{totalScore} <span className="text-xs font-normal text-slate-400">/ {maxScore}</span></div>
                <div className="text-xs font-medium text-slate-300">{percentage}% • GPA {gpa}</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase font-medium text-slate-400">{ht.calcGradeLabel}</div>
                <div className="text-3xl font-bold text-emerald-400">{gradeLetter}</div>
                <div className="text-[11px] font-medium text-slate-300 truncate max-w-[140px]">{levelText}</div>
              </div>
            </div>
          </div>

          {/* Interactive Indicators */}
          <div className="pt-6 space-y-4">
            <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              {ht.calcSubjectTopic}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              
              {/* Indicator 1 */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{ht.calcInd1}</span>
                  <span className="text-slate-600 font-mono text-[11px] font-medium">{ht.calcLevelIndicator(demoRatings['ind-1'])}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[1, 2, 3, 4].map((r) => (
                    <button
                      key={r}
                      onClick={() => setDemoRatings({ ...demoRatings, 'ind-1': r })}
                      className={`py-1.5 rounded-lg font-medium transition text-xs border ${
                        demoRatings['ind-1'] === r
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ht.calcLevelBtn(r)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Indicator 2 */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{ht.calcInd2}</span>
                  <span className="text-slate-600 font-mono text-[11px] font-medium">{ht.calcLevelIndicator(demoRatings['ind-2'])}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[1, 2, 3, 4].map((r) => (
                    <button
                      key={r}
                      onClick={() => setDemoRatings({ ...demoRatings, 'ind-2': r })}
                      className={`py-1.5 rounded-lg font-medium transition text-xs border ${
                        demoRatings['ind-2'] === r
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ht.calcLevelBtn(r)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Indicator 3 - Has Remedial */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900">{ht.calcInd3}</span>
                    <span className="block text-[11px] text-amber-700 font-medium mt-0.5">
                      {ht.calcInd3Sub}
                    </span>
                  </div>
                  <span className="text-emerald-700 font-mono text-[11px] font-semibold">
                    {demoRemedial['ind-3'] !== undefined ? ht.calcInd3Improved(demoRemedial['ind-3']) : ht.calcLevelIndicator(demoRatings['ind-3'])}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[1, 2, 3, 4].map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        setDemoRatings({ ...demoRatings, 'ind-3': r });
                        setDemoRemedial({ ...demoRemedial, 'ind-3': Math.min(4, r + 1) });
                      }}
                      className={`py-1.5 rounded-lg font-medium transition text-xs border ${
                        demoRatings['ind-3'] === r
                          ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ht.calcLevelBtn(r)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Indicator 4 */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{ht.calcInd4}</span>
                  <span className="text-slate-600 font-mono text-[11px] font-medium">{ht.calcLevelIndicator(demoRatings['ind-4'])}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[1, 2, 3, 4].map((r) => (
                    <button
                      key={r}
                      onClick={() => setDemoRatings({ ...demoRatings, 'ind-4': r })}
                      className={`py-1.5 rounded-lg font-medium transition text-xs border ${
                        demoRatings['ind-4'] === r
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ht.calcLevelBtn(r)}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <span>{ht.calcFootnote}</span>
              <button
                onClick={() => setCurrentView(currentUser ? 'portal' : 'login')}
                className="font-semibold text-slate-900 hover:underline flex items-center gap-1 flex-shrink-0"
              >
                <span>{currentUser ? ht.calcViewDashboard : ht.calcViewPortal}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* CORE FEATURES */}
      <section id="features" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.featBadge}</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tracking-tight">
            {ht.featTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            {ht.featSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ht.feat1Title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ht.feat1Desc}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ht.feat2Title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ht.feat2Desc}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <Printer className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ht.feat3Title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ht.feat3Desc}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <Lock className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ht.feat4Title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ht.feat4Desc}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <Users className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ht.feat5Title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ht.feat5Desc}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200/80 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <Building className="w-5 h-5 text-slate-700" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ht.feat6Title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ht.feat6Desc}
            </p>
          </div>

        </div>
      </section>

      {/* CDC 4-LEVEL RUBRIC VISUALIZER */}
      <section id="rubric" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.rubricBadge}</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tracking-tight">
              {ht.rubricTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {ht.rubricDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Level 4 (तह ४)</span>
                <span className="text-[11px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">90% - 100%</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{ht.rubricLvl4Name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {ht.rubricLvl4Desc}
              </p>
              <div className="text-[11px] text-emerald-800 font-semibold pt-1">{ht.rubricLvl4Grade}</div>
            </div>

            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800">Level 3 (तह ३)</span>
                <span className="text-[11px] font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">70% - 89.9%</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{ht.rubricLvl3Name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {ht.rubricLvl3Desc}
              </p>
              <div className="text-[11px] text-blue-800 font-semibold pt-1">{ht.rubricLvl3Grade}</div>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Level 2 (तह २)</span>
                <span className="text-[11px] font-mono bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">40% - 69.9%</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{ht.rubricLvl2Name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {ht.rubricLvl2Desc}
              </p>
              <div className="text-[11px] text-amber-800 font-semibold pt-1">{ht.rubricLvl2Grade}</div>
            </div>

            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-800">Level 1 (तह १)</span>
                <span className="text-[11px] font-mono bg-rose-100 text-rose-800 px-2 py-0.5 rounded font-bold">&lt; 40%</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{ht.rubricLvl1Name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {ht.rubricLvl1Desc}
              </p>
              <div className="text-[11px] text-rose-800 font-semibold pt-1">{ht.rubricLvl1Grade}</div>
            </div>

          </div>
        </div>
      </section>

      {/* ROLE PORTALS SHOWCASE */}
      <section id="roles" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.rolesBadge}</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tracking-tight">
            {ht.rolesTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {ht.rolesSubtitle}
          </p>
        </div>

        {/* Role Tabs */}
        <div className="flex items-center justify-center gap-2 pb-6 flex-wrap">
          {[
            { id: 'principal', label: ht.rolePrincipalTab, icon: GraduationCap },
            { id: 'teacher', label: ht.roleTeacherTab, icon: Users },
            { id: 'parent', label: ht.roleParentTab, icon: Smartphone },
            { id: 'admin', label: ht.roleAdminTab, icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeRoleTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveRoleTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Box */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
          {activeRoleTab === 'principal' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">School Admin & Principal Console</span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{ht.princTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ht.princDesc}
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.princP1}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.princP2}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.princP3}</span>
                  </li>
                </ul>
                <button
                  onClick={() => setCurrentView(currentUser ? 'portal' : 'login')}
                  className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 transition shadow-xs"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{ht.princOpenBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-semibold text-slate-900 text-xs">{ht.princCardHeader}</span>
                  <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Marking Window: OPEN
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <span className="text-slate-500 text-[10px] block">{ht.princCardTotal}</span>
                    <span className="text-base font-bold text-slate-900">{ht.princCardTotalVal}</span>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <span className="text-slate-500 text-[10px] block">{ht.princCardRemedial}</span>
                    <span className="text-base font-bold text-amber-700">{ht.princCardRemedialVal}</span>
                  </div>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-600">
                  {ht.princCardNote}
                </div>
              </div>
            </div>
          )}

          {activeRoleTab === 'teacher' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Teacher Digital Register</span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{ht.teachTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ht.teachDesc}
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.teachP1}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.teachP2}</span>
                  </li>
                </ul>
                <button
                  onClick={() => setCurrentView(currentUser ? 'portal' : 'login')}
                  className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 transition shadow-xs"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{ht.teachOpenBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-900 border-b border-slate-200 pb-2">{ht.teachCardHeader}</div>
                <div className="space-y-2">
                  <div className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900">{ht.teachCardRow1}</span>
                    <span className="text-emerald-700 font-semibold">{ht.teachCardRow1Val}</span>
                  </div>
                  <div className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900">{ht.teachCardRow2}</span>
                    <span className="text-amber-700 font-semibold">{ht.teachCardRow2Val}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeRoleTab === 'parent' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Parent & Student Portal</span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{ht.parentTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ht.parentDesc}
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.parentP1}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.parentP2}</span>
                  </li>
                </ul>
                <button
                  onClick={() => setCurrentView(currentUser ? 'portal' : 'login')}
                  className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 transition shadow-xs"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{ht.parentOpenBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-900 border-b border-slate-200 pb-2">{ht.parentCardHeader}</div>
                <div className="p-4 bg-white border border-slate-200 rounded-lg text-center space-y-1">
                  <div className="text-[11px] text-slate-500">{ht.parentCardTerm}</div>
                  <div className="text-2xl font-bold text-slate-900">{ht.parentCardGpa}</div>
                  <div className="text-xs text-emerald-700 font-medium">{ht.parentCardGradeText}</div>
                </div>
              </div>
            </div>
          )}

          {activeRoleTab === 'admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Asynex Group Platform Console</span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{ht.adminTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ht.adminDesc}
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.adminP1}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{ht.adminP2}</span>
                  </li>
                </ul>
                <button
                  onClick={() => setCurrentView(currentUser ? 'portal' : 'login')}
                  className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 transition shadow-xs"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{ht.adminOpenBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-900 border-b border-slate-200 pb-2">{ht.adminCardHeader}</div>
                <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>{ht.adminCardRow1}</span>
                    <span className="text-slate-900 font-bold">{ht.adminCardRow1Val}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>{ht.adminCardRow2}</span>
                    <span className="text-emerald-700 font-semibold">{ht.adminCardRow2Val}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* PRICING PLANS */}
      <section id="pricing" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.pricingBadge}</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tracking-tight">
            {ht.pricingTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            {ht.pricingSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Plan 1 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.plan1Name}</span>
              <h3 className="text-lg font-bold text-slate-900">{ht.plan1Target}</h3>
              <div className="text-2xl font-bold text-slate-900">{ht.plan1Price} <span className="text-xs font-normal text-slate-500">{ht.plan1Period}</span></div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan1F1}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan1F2}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan1F3}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan1F4}</li>
              </ul>
            </div>
            <a
              href="#contact"
              className="w-full h-10 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs flex items-center justify-center transition-colors"
            >
              {ht.plan1Btn}
            </a>
          </div>

          {/* Plan 2 - Featured */}
          <div className="p-6 rounded-2xl bg-white border-2 border-slate-900 shadow-sm flex flex-col justify-between space-y-6 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-semibold uppercase tracking-wider">
              {ht.plan2Badge}
            </div>
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.plan2Name}</span>
              <h3 className="text-lg font-bold text-slate-900">{ht.plan2Target}</h3>
              <div className="text-2xl font-bold text-slate-900">{ht.plan2Price} <span className="text-xs font-normal text-slate-500">{ht.plan2Period}</span></div>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan2F1}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan2F2}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan2F3}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan2F4}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan2F5}</li>
              </ul>
            </div>
            <a
              href="#contact"
              className="w-full h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs flex items-center justify-center transition shadow-xs"
            >
              {ht.plan2Btn}
            </a>
          </div>

          {/* Plan 3 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.plan3Name}</span>
              <h3 className="text-lg font-bold text-slate-900">{ht.plan3Target}</h3>
              <div className="text-2xl font-bold text-slate-900">{ht.plan3Price} <span className="text-xs font-normal text-slate-500">{ht.plan3Period}</span></div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan3F1}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan3F2}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan3F3}</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{ht.plan3F4}</li>
              </ul>
            </div>
            <a
              href="#contact"
              className="w-full h-10 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs flex items-center justify-center transition-colors"
            >
              {ht.plan3Btn}
            </a>
          </div>

        </div>
      </section>

      {/* DEMO REQUEST & CONTACT */}
      <section id="contact" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{ht.contactBadge}</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {ht.contactTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {ht.contactSubtitle}
              </p>

              <div className="space-y-3 pt-2 text-xs text-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <span>9821439813 / 9828631698</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                    <Building className="w-4 h-4" />
                  </div>
                  <span>{ht.contactLocation}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span>asynex.catalyst@gmail.com</span>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
              {demoSubmitted ? (
                <div className="text-center py-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{ht.formThanksTitle}</h3>
                  <p className="text-xs text-slate-600">
                    {ht.formThanksDesc}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleDemoSubmit} className="space-y-3.5 text-xs">
                  <h3 className="font-bold text-slate-900 text-sm">{ht.formHeader}</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">{ht.formSchoolLabel}</label>
                      <input
                        type="text"
                        required
                        value={demoForm.schoolName}
                        onChange={(e) => setDemoForm({ ...demoForm, schoolName: e.target.value })}
                        placeholder={ht.formSchoolPl}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">{ht.formContactLabel}</label>
                      <input
                        type="text"
                        required
                        value={demoForm.contactPerson}
                        onChange={(e) => setDemoForm({ ...demoForm, contactPerson: e.target.value })}
                        placeholder={ht.formContactPl}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">{ht.formPhoneLabel}</label>
                      <input
                        type="tel"
                        required
                        value={demoForm.phone}
                        onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                        placeholder="+977-98XXXXXXXX"
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">{ht.formEmailLabel}</label>
                      <input
                        type="email"
                        value={demoForm.email}
                        onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                        placeholder={ht.formEmailPl}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">{ht.formProvinceLabel}</label>
                      <select
                        value={demoForm.province}
                        onChange={(e) => setDemoForm({ ...demoForm, province: e.target.value })}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      >
                        {NEPAL_PROVINCES.map((p) => (
                          <option key={p.en} value={p.en}>
                            {isNe ? p.ne : p.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">{ht.formMunicipalityLabel}</label>
                      <input
                        type="text"
                        required
                        value={demoForm.municipality}
                        onChange={(e) => setDemoForm({ ...demoForm, municipality: e.target.value })}
                        placeholder={ht.formMunicipalityPl}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-medium mb-1">{ht.formStudentsLabel}</label>
                    <select
                      value={demoForm.studentCount}
                      onChange={(e) => setDemoForm({ ...demoForm, studentCount: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    >
                      <option value="under-150">{ht.formStudentsOpt1}</option>
                      <option value="150-300">{ht.formStudentsOpt2}</option>
                      <option value="300-600">{ht.formStudentsOpt3}</option>
                      <option value="600+">{ht.formStudentsOpt4}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-medium mb-1">{ht.formMsgLabel}</label>
                    <textarea
                      rows={2}
                      value={demoForm.message}
                      onChange={(e) => setDemoForm({ ...demoForm, message: e.target.value })}
                      placeholder={ht.formMsgPl}
                      className="w-full p-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shadow-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{ht.formSubmitBtn}</span>
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center">
              <img src={ASYNEX_LOGO} alt="Asynex Group" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">{ht.footerBrand}</div>
              <div className="text-[11px] text-slate-500">{ht.footerLocation}</div>
            </div>
          </div>

          <div className="text-center md:text-right space-y-0.5">
            <div>{ht.footerCdcLine}</div>
            <div className="text-[11px] text-slate-400">{ht.footerCopyright}</div>
          </div>
        </div>
      </footer>

    </div>
  );
};
