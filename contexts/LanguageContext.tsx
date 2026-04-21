
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AppLanguage } from '../types';

const TRANSLATIONS = {
  RU: {
    dashboard: "Дашборд",
    tribe: "Племя",
    calibration: "Калибровка",
    bikes: "Гараж",
    profile: "Профиль",
    language: "Язык",
    globalHealth: "Общая Целостность",
    diagnosticStack: "Стек Диагностики",
    neuralSync: "Нейро-Синхронизация",
    sonicPulse: "Звуковой Импульс",
    visualSync: "Визуальный Синхрон",
    startScan: "Глобальное Сканирование",
    technicianProtocol: "Протокол Техника",
    bikesLimit: "Лимит: 3 велосипеда",
    selectBike: "Выбор Велосипеда",
    temp: "Темп.",
    condition: "Условия",
    integrityShield: "Щит Целостности",
    spectralAnalyzer: "Спектральный Анализатор",
    analyzing: "Нейронный Анализ...",
    waitingSignal: "Ожидание сигнала...",
    acousticNote: "Акустическая заметка",
    healthStatus: "Статус Здоровья",
    actionProtocol: "Протокол Действий",
    nextCycle: "Следующий Цикл",
    days: "ДНЕЙ",
    systemLocked: "СИСТЕМА ЗАБЛОКИРОВАНА",
    ritualProcedure: "Процедура Ритуала",
    physicalInspection: "Физическая Проверка",
    physicalNote: "Посетите мастерскую-партнер для проверки тормозов.",
    socialSync: "Социальная Синхронизация",
    socialNote: "Отметьтесь у других курьеров для подтверждения статуса.",
    performRitual: "Выполнить Ритуал",
    calibrationNote: "Завершение разблокирует ИИ-диагностику на 90 дней.",
    communityBonus: "Бонус Сообщества",
    bonusNote: "Скидка 15% на зимнюю резину.",
    ice: "Гололед",
    salt: "Реагенты",
    traffic: "Трафик",
    reportSignal: "ПЕРЕДАТЬ СИГНАЛ",
    intelFeed: "Лента Разведки",
    reporterStatus: "Статус Репортера",
    detectedAt: "Обнаружено в",
    intelNote: "Заметка Разведки",
    dismissIntel: "Скрыть Данные",
    newHazard: "Новый Сигнал Опасности",
    signalType: "Тип Сигнала",
    locationID: "Идентификатор Места",
    verifySignal: "Проверить Сигнал",
    integrityCheck: "Проверка Достоверности",
    integrityWarn: "Ложные сигналы вредят всей сети.",
    finalBroadcast: "Финальная Трансляция",
    revise: "Исправить",
    globalIntegrity: "Глобальная Целостность",
    sensorOutput: "Выход Сенсора",
    diagnosticSync: "Синхронизация Диагностики",
    environmentControl: "Контроль Среды",
    proTips: "Советы Мастера",
    emergencyFix: "Экстренный Ремонт",
    postShift: "После Смены",
    fieldRepair: "В Поле",
    frame: "Рама",
    brakes: "Тормоза",
    chain: "Цепь",
    tires: "Покрышки",
    transmission: "Трансмиссия",
    steps_frame: ["Швы каретки", "УЗ-скан карбона", "Очистка от соли"],
    steps_brakes: ["Замер ротора", "Проверка колодок", "Прокачка линии"],
    steps_chain: ["Замер растяжения", "Удаление парафина", "Смазка Wet Lube"],
    steps_tires: ["TPI боковин", "Проверка герметика", "Биение обода"],
    steps_transmission: ["Юстировка петуха", "Износ роликов", "Чистка кассеты"]
  },
  EN: {
    dashboard: "Dashboard",
    tribe: "Tribe",
    calibration: "Calibration",
    bikes: "Garage",
    profile: "Profile",
    language: "Language",
    globalHealth: "Global Integrity",
    diagnosticStack: "Diagnostic Stack",
    neuralSync: "Neural Synchronization",
    sonicPulse: "Sonic Pulse",
    visualSync: "Visual Sync",
    startScan: "Global Scan",
    technicianProtocol: "Technician Protocol",
    bikesLimit: "Limit: 3 bicycles",
    selectBike: "Select Bicycle",
    temp: "Temp.",
    condition: "Condition",
    integrityShield: "Integrity Shield",
    spectralAnalyzer: "Spectral Analyzer",
    analyzing: "Neural Analysis...",
    waitingSignal: "Waiting for signal...",
    acousticNote: "Acoustic Note",
    healthStatus: "Health Status",
    actionProtocol: "Action Protocol",
    nextCycle: "Next Cycle",
    days: "DAYS",
    systemLocked: "SYSTEM LOCKED",
    ritualProcedure: "Ritual Procedure",
    physicalInspection: "Physical Inspection",
    physicalNote: "Visit a partner workshop for brake checks.",
    socialSync: "Social Synchronization",
    socialNote: "Check in with other couriers to confirm status.",
    performRitual: "Perform Ritual",
    calibrationNote: "Completing will unlock AI diagnostics for 90 days.",
    communityBonus: "Community Bonus",
    bonusNote: "15% off winter tires.",
    ice: "Ice",
    salt: "Salt",
    traffic: "Traffic",
    reportSignal: "REPORT SIGNAL",
    intelFeed: "Intelligence Feed",
    reporterStatus: "Reporter Status",
    detectedAt: "Detected At",
    intelNote: "Intel Note",
    dismissIntel: "Dismiss Intel",
    newHazard: "New Hazard Signal",
    signalType: "Signal Type",
    locationID: "Location Identifier",
    verifySignal: "Verify Signal",
    integrityCheck: "Integrity Check",
    integrityWarn: "False signals degrade the network.",
    finalBroadcast: "Final Broadcast",
    revise: "Revise",
    globalIntegrity: "Global Integrity",
    sensorOutput: "Sensor Output",
    diagnosticSync: "Diagnostic Sync",
    environmentControl: "Environment Control",
    proTips: "Master Tips",
    emergencyFix: "Emergency Fix",
    postShift: "Post-Shift",
    fieldRepair: "Field Repair",
    frame: "Frame",
    brakes: "Brakes",
    chain: "Chain",
    tires: "Tires",
    transmission: "Transmission",
    steps_frame: ["Bottom bracket seams", "Carbon UZ-scan", "Salt removal"],
    steps_brakes: ["Rotor thickness", "Pad check", "Bleed hydraulic line"],
    steps_chain: ["Stretch measurement", "Wax removal", "Wet Lube application"],
    steps_tires: ["Side wall TPI", "Sealant check", "Rim truing"],
    steps_transmission: ["Derailleur alignment", "Pulley wear", "Cassette cleaning"]
  }
};

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: keyof typeof TRANSLATIONS.RU) => string;
  ta: (key: string) => string[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('app_lang');
    return (saved as AppLanguage) || 'RU';
  });

  const updateLanguage = (lang: AppLanguage) => {
    setLanguage(lang);
    localStorage.setItem('app_lang', lang);
  };

  const t = (key: keyof typeof TRANSLATIONS.RU): string => {
    const val = TRANSLATIONS[language][key];
    return typeof val === 'string' ? val : String(key);
  };

  const ta = (key: string): string[] => {
    const val = (TRANSLATIONS[language] as any)[key];
    return Array.isArray(val) ? val : [];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: updateLanguage, t, ta }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
