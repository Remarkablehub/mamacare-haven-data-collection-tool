import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "yo" | "ig" | "fr";

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    title: "MamaCare Haven - Field Data Collector",
    studentInfo: "Student Information",
    facilityInfo: "Facility Information",
    contactDetails: "Contact Details",
    servicesCapabilities: "Services & Capabilities",
    collaborationResearch: "Collaboration & Research",
    signatureAgreement: "Signature & Agreement",
    online: "Online",
    offline: "Offline",
    submit: "Submit",
    save: "Save",
    sync: "Sync Now",
    exportPDF: "Export PDF",
    studentName: "Student Name",
    studentId: "Student ID",
    facilityName: "Facility Name",
    facilityType: "Facility Type",
    facilityAddress: "Facility Address",
    captureGPS: "Capture GPS",
    addPhotos: "Add Photos",
    contactName: "Primary Contact Name",
    contactRole: "Position/Role",
    contactPhone: "Phone Number",
    contactEmail: "Email Address",
    preferredLanguage: "Preferred Communication Language",
    servicesOffered: "Services Offered",
    monthlyPatients: "Approximate Monthly Patients",
    partnershipInterest: "Partnership with MamaCare Haven",
    yes: "Yes",
    no: "No",
    maybe: "Maybe",
    english: "English",
    yoruba: "Yoruba",
    igbo: "Igbo",
    hausa: "Hausa",
    french: "French",
    other: "Other",
  },
  yo: {
    title: "MamaCare Haven - Ohun Elo Ikojopo Data",
    studentInfo: "Alaye Akeko",
    facilityInfo: "Alaye Ile-iwosan",
    contactDetails: "Alaye Olubasun",
    servicesCapabilities: "Awon Isinse ati Agbara",
    collaborationResearch: "Ifowosowopo ati Iwadii",
    signatureAgreement: "Ibuwolu ati Adehun",
    online: "Lori ayelujara",
    offline: "Ko si ayelujara",
    submit: "Fi ranhe",
    save: "Toju",
    sync: "Mupadosi bayi",
    exportPDF: "Jade PDF",
    studentName: "Oruko Akeko",
    studentId: "Nọmba Akeko",
    facilityName: "Oruko Ile-iwosan",
    facilityType: "Iru Ile-iwosan",
    facilityAddress: "Adiresi Ile-iwosan",
    captureGPS: "Gba GPS",
    addPhotos: "Fi Awon Aworan kun",
    contactName: "Oruko Olubasun Akoko",
    contactRole: "Ipo/Ojuse",
    contactPhone: "Nọmba Foonu",
    contactEmail: "Adiresi Imeeli",
    preferredLanguage: "Ede Ti O Fẹran Fun Ibaraenisepo",
    servicesOffered: "Awon Isinse Ti A Npese",
    monthlyPatients: "Awon Alaisan Osu",
    partnershipInterest: "Ifowosowopo pelu MamaCare Haven",
    yes: "Bẹni",
    no: "Rara",
    maybe: "Boya",
    english: "Geesi",
    yoruba: "Yoruba",
    igbo: "Igbo",
    hausa: "Hausa",
    french: "Faranse",
    other: "Omiran",
  },
  ig: {
    title: "MamaCare Haven - Ngwa Nchikota Data",
    studentInfo: "Ozi Nwata Akwukwo",
    facilityInfo: "Ozi Ulo Ogwu",
    contactDetails: "Nkowa Nkwukọrịta",
    servicesCapabilities: "Ọrụ na Ikike",
    collaborationResearch: "Nkwekọ na Nchọpụta",
    signatureAgreement: "Mbinye aka na Nkwekọ",
    online: "Na intanet",
    offline: "Na-anọghị na intanet",
    submit: "Zipu",
    save: "Chekwa",
    sync: "Mekọrịta ugbu a",
    exportPDF: "Wepụta PDF",
    studentName: "Aha Nwata Akwukwo",
    studentId: "Nọmba Nwata Akwukwo",
    facilityName: "Aha Ulo Ogwu",
    facilityType: "Ụdị Ulo Ogwu",
    facilityAddress: "Adreesi Ulo Ogwu",
    captureGPS: "Weta GPS",
    addPhotos: "Tinye Foto",
    contactName: "Aha Onye Nkwukọrịta Mbụ",
    contactRole: "Ọkwa/Ọrụ",
    contactPhone: "Nọmba Ekwentị",
    contactEmail: "Adreesi Ọdịrị",
    preferredLanguage: "Asụsụ Nkwukọrịta Masịrị",
    servicesOffered: "Ọrụ A Na-enye",
    monthlyPatients: "Ndị Ọrịa Kwa Ọnwa",
    partnershipInterest: "Mmekọrịta na MamaCare Haven",
    yes: "Ee",
    no: "Mba",
    maybe: "Ikekwe",
    english: "Bekee",
    yoruba: "Yoruba",
    igbo: "Igbo",
    hausa: "Hausa",
    french: "French",
    other: "Nke ọzọ",
  },
  fr: {
    title: "MamaCare Haven - Collecteur de Données Terrain",
    studentInfo: "Informations Étudiant",
    facilityInfo: "Informations Établissement",
    contactDetails: "Coordonnées",
    servicesCapabilities: "Services et Capacités",
    collaborationResearch: "Collaboration et Recherche",
    signatureAgreement: "Signature et Accord",
    online: "En ligne",
    offline: "Hors ligne",
    submit: "Soumettre",
    save: "Sauvegarder",
    sync: "Synchroniser maintenant",
    exportPDF: "Exporter PDF",
    studentName: "Nom de l'Étudiant",
    studentId: "ID Étudiant",
    facilityName: "Nom de l'Établissement",
    facilityType: "Type d'Établissement",
    facilityAddress: "Adresse de l'Établissement",
    captureGPS: "Capturer GPS",
    addPhotos: "Ajouter Photos",
    contactName: "Nom du Contact Principal",
    contactRole: "Poste/Rôle",
    contactPhone: "Numéro de Téléphone",
    contactEmail: "Adresse Email",
    preferredLanguage: "Langue de Communication Préférée",
    servicesOffered: "Services Offerts",
    monthlyPatients: "Patients Mensuels Approximatifs",
    partnershipInterest: "Partenariat avec MamaCare Haven",
    yes: "Oui",
    no: "Non",
    maybe: "Peut-être",
    english: "Anglais",
    yoruba: "Yoruba",
    igbo: "Igbo",
    hausa: "Hausa",
    french: "Français",
    other: "Autre",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("mamacare-language") as Language;
    if (saved && ["en", "yo", "ig", "fr"].includes(saved)) {
      setCurrentLanguage(saved);
    }
  }, []);

  const setLanguage = (language: Language) => {
    setCurrentLanguage(language);
    localStorage.setItem("mamacare-language", language);
  };

  const t = (key: string): string => {
    return translations[currentLanguage][key as keyof typeof translations["en"]] || key;
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
