import { Language } from '../types/spatia';
import {
  AccuracyMetricKey,
  AccuracyModelKey,
  BuildingTypeKey,
  EvalSetId,
  ForecastScenario,
  ForecastTabId,
} from '../types/growthForecast';

export interface GrowthGlossaryItem {
  term: { en: string; ar: string };
  plain: { en: string; ar: string };
}

export const FORECAST_COPY = {
  screenTitle: { en: 'Growth Forecast', ar: 'توقعات النمو' },
  backToApp: { en: 'Back', ar: 'رجوع' },
  demoBanner: {
    en: 'DEMO - synthetic data, not a real forecast',
    ar: 'بيانات تجريبية (DEMO) - بيانات اصطناعية وليست توقعاً حقيقياً',
  },
  infoButtonLabel: { en: 'Guide', ar: 'الدليل' },
  infoSheetTitle: { en: 'How to read this', ar: 'كيف تقرأ هذه الشاشة' },
  close: { en: 'Close', ar: 'إغلاق' },

  scenarios: {
    low: { en: 'Low', ar: 'منخفض' },
    base: { en: 'Base', ar: 'أساسي' },
    high: { en: 'High', ar: 'مرتفع' },
  } as Record<ForecastScenario, { en: string; ar: string }>,

  scenarioWord: { en: 'scenario', ar: 'سيناريو' },
  scenarioHint: {
    en: 'Low = 0.8x, Base = 1x, High = 1.2x of the recent yearly building rate',
    ar: 'منخفض = 0.8×، أساسي = 1×، مرتفع = 1.2× من معدل البناء السنوي الأخير',
  },
  scenarioLabel: { en: 'Growth pace', ar: 'وتيرة النمو' },
  yearLabel: { en: 'Year', ar: 'السنة' },
  observedBadge: { en: 'OBSERVED', ar: 'مرصود' },
  forecastBadge: { en: 'FORECAST', ar: 'توقع' },
  observedWord: { en: 'Observed', ar: 'مرصود' },
  forecastWord: { en: 'Forecast', ar: 'توقع' },
  play: { en: 'Play', ar: 'تشغيل' },
  pause: { en: 'Pause', ar: 'إيقاف' },
  prevYear: { en: 'Previous year', ar: 'السنة السابقة' },
  nextYear: { en: 'Next year', ar: 'السنة التالية' },

  tabs: {
    map: { en: 'Map', ar: 'الخريطة' },
    compare: { en: 'Compare', ar: 'مقارنة' },
    trends: { en: 'Trends', ar: 'الاتجاهات' },
    accuracy: { en: 'Accuracy', ar: 'الدقة' },
  } as Record<ForecastTabId, { en: string; ar: string }>,

  buildingTypes: {
    residential: { en: 'Residential', ar: 'سكني' },
    commercial: { en: 'Commercial', ar: 'تجاري' },
    school: { en: 'School', ar: 'مدرسة' },
    university: { en: 'University', ar: 'جامعة' },
    hospital: { en: 'Hospital', ar: 'مستشفى' },
    hotel: { en: 'Hotel', ar: 'فندق' },
    other: { en: 'Other', ar: 'أخرى' },
  } as Record<BuildingTypeKey, { en: string; ar: string }>,

  mapTab: {
    viewModeLabel: { en: 'Color buildings by', ar: 'تلوين المباني حسب' },
    modeType: { en: 'Building type', ar: 'نوع المبنى' },
    modeYear: { en: 'Year added', ar: 'سنة الإضافة' },
    resetView: { en: 'Reset', ar: 'إعادة ضبط' },
    zoomIn: { en: 'Zoom in', ar: 'تكبير' },
    zoomOut: { en: 'Zoom out', ar: 'تصغير' },
    zoomHint: {
      en: 'Tap any building to inspect · Pinch or drag map',
      ar: 'اضغط على أي مبنى للتفاصيل · اسحب أو قرّب الخريطة',
    },
    legendTitle: {
      en: 'Filter by building type',
      ar: 'تصفية حسب نوع المبنى',
    },
    showAllTypes: { en: 'Show all', ar: 'إظهار الكل' },
    noMatch: { en: 'No buildings match the filter', ar: 'لا توجد مباني مطابقة للتصفية' },
    roads: { en: 'Roads', ar: 'طرق' },
    parks: { en: 'Parks', ar: 'حدائق' },
    restricted: { en: 'Restricted', ar: 'مقيدة' },
    parkCanvas: { en: 'PARK', ar: 'حديقة' },
    restrictedCanvas: { en: 'NO BUILD', ar: 'محظور' },
    addedThisYear: { en: 'Highlighted = added this year', ar: 'محدد = أُضيف هذه السنة' },
    observedDarkGrey: { en: 'Observed (2018-2026)', ar: 'مرصود (2018-2026)' },
    tooltip: {
      tapHint: {
        en: 'Tap any building rectangle on the map to see its size, year, and prediction score.',
        ar: 'اضغط على أي مبنى في الخريطة لعرض مساحته وسنته وتفاصيل التوقع.',
      },
      id: { en: 'ID', ar: 'المعرف' },
      type: { en: 'Type', ar: 'النوع' },
      area: { en: 'Area', ar: 'المساحة' },
      yearAdded: { en: 'Year', ar: 'السنة' },
      status: { en: 'Status', ar: 'الحالة' },
      observed: { en: 'Observed', ar: 'مرصود' },
      predicted: { en: 'Predicted', ar: 'متوقع' },
      locationScore: { en: 'Location score', ar: 'مؤشر الموقع' },
      locationScoreNote: {
        en: 'uncalibrated model score, NOT a probability',
        ar: 'درجة نموذج غير معايرة، وليست احتمالاً إحصائياً',
      },
      typeScore: { en: 'Type score', ar: 'درجة النوع' },
      typeMethod: { en: 'Type method', ar: 'طريقة تحديد النوع' },
      learnedType: { en: 'Learned from data', ar: 'مكتسب من البيانات' },
      plannedUse: { en: 'Planned-use constraint', ar: 'قيد استخدام مخطط' },
    },
    kpis: {
      totalBuildings: { en: 'Total buildings', ar: 'إجمالي المباني' },
      newThisYear: { en: 'Added this year', ar: 'مضاف هذه السنة' },
      newSince2026: { en: 'New since 2026', ar: 'جديد منذ 2026' },
      residential: { en: 'Residential', ar: 'المباني السكنية' },
      builtUpArea: { en: 'Built-up area', ar: 'المساحة المبنية' },
      vsPrevYear: { en: 'vs prev yr', ar: 'عن العام السابق' },
      firstYear: { en: 'Starting year', ar: 'سنة البداية' },
      beforeBaseline: { en: 'Pre-2026 observed', ar: 'قبل 2026' },
    },
  },

  compareTab: {
    before: { en: 'BEFORE', ar: 'قبل' },
    after: { en: 'AFTER', ar: 'بعد' },
    buildingsUnit: { en: 'buildings', ar: 'مبنى' },
    beforeYearLabel: { en: 'Before', ar: 'قبل' },
    afterYearLabel: { en: 'After', ar: 'بعد' },
    dragHint: { en: 'Slide divider left or right', ar: 'اسحب الفاصل يميناً أو يساراً' },
    changeByTypeTitle: { en: 'Change by building type', ar: 'التغير حسب نوع المبنى' },
    colType: { en: 'Type', ar: 'النوع' },
    colDiff: { en: 'Difference', ar: 'الفرق' },
    timelineTitle: { en: 'Quick year jump (2026-2030)', ar: 'انتقال سريع (2026-2030)' },
    timelineHint: {
      en: 'Tap any snapshot to switch the active year',
      ar: 'اضغط على أي خريطة للانتقال لتلك السنة',
    },
  },

  trendsTab: {
    totalChartTitle: { en: 'How total buildings grow (2018-2030)', ar: 'نمو إجمالي المباني (2018-2030)' },
    totalChartDesc: {
      en: 'Tap any year point to inspect Observed vs Low / Base / High scenarios.',
      ar: 'اضغط على أي نقطة لمقارنة المرصود مع سيناريوهات النمو.',
    },
    observedForecastLabel: { en: 'Observed | Forecast', ar: 'مرصود | توقع' },
    stackedChartTitle: {
      en: 'Mix by building type each year',
      ar: 'توزيع المباني حسب النوع سنوياً',
    },
    newBarsTitle: {
      en: 'New buildings added each year',
      ar: 'المباني الجديدة المضافة كل سنة',
    },
    compositionTitle: {
      en: 'Share by type: Selected year vs 2026',
      ar: 'نسبة الأنواع: السنة المختارة مقابل 2026',
    },
    tableTitle: { en: 'Show yearly numbers table', ar: 'عرض جدول الأرقام السنوية' },
    downloadCsv: { en: 'Download CSV', ar: 'تنزيل CSV' },
    cols: {
      year: { en: 'Year', ar: 'السنة' },
      existing: { en: 'Existing', ar: 'قائم' },
      new: { en: 'New', ar: 'جديد' },
      total: { en: 'Total', ar: 'الإجمالي' },
      growthPct: { en: 'Area growth %', ar: 'نمو المساحة ٪' },
    },
  },

  accuracyTab: {
    evalSetLabel: { en: 'Test period', ar: 'فترة الاختبار' },
    evalSets: {
      validation_R7: {
        short: { en: 'R7 check (2023-24)', ar: 'تحقق R7 (2023-24)' },
        explain: {
          en: 'Validation on separate district R7 used to compare models during tuning.',
          ar: 'اختبار على منطقة R7 لمقارنة النماذج أثناء الضبط.',
        },
      },
      backtest_R8_one_step: {
        short: { en: 'R8 1-yr test (2025-26)', ar: 'اختبار R8 سنة (2025-26)' },
        explain: {
          en: '1-year ahead test on unseen years 2025-2026 starting from real prior buildings.',
          ar: 'اختبار سنة واحدة للأمام على سنتي 2025-2026 انطلاقاً من المباني الحقيقية.',
        },
      },
      backtest_R8_recursive: {
        short: { en: 'R8 2-yr test (recursive)', ar: 'اختبار R8 سنتان (تراكمي)' },
        explain: {
          en: '2-year rollout where 2026 uses the model’s own 2025 predictions, so errors can add up.',
          ar: 'توقع لعامين حيث يعتمد 2026 على توقعات 2025، مما قد يراكم الأخطاء.',
        },
      },
    } as Record<EvalSetId, { short: { en: string; ar: string }; explain: { en: string; ar: string } }>,

    meanLabel: { en: 'Model scorecard (mean)', ar: 'مقارنة النماذج (المتوسط)' },
    showAllMetrics: { en: 'All 10 metrics', ar: 'كل الـ 10 مقاييس' },
    keyMetricsOnly: { en: 'Key metrics', ar: 'أهم المقاييس' },
    expandYears: { en: 'Per-year rows', ar: 'تفاصيل السنوات' },
    collapseYears: { en: 'Hide years', ar: 'إخفاء السنوات' },
    usedForForecast: { en: 'Forecast model', ar: 'نموذج التوقع' },
    bestHighlightNote: {
      en: 'Green cell = best in column · Tap any column title to see what it means.',
      ar: 'الخلية الخضراء = الأفضل في العمود · اضغط على أي عنوان لمعرفة معناه.',
    },
    modelNames: {
      baseline: { en: 'Baseline', ar: 'القاعدة المرجعية' },
      CA: { en: 'CA', ar: 'الأتمتة الخلوية CA' },
      ConvLSTM: { en: 'ConvLSTM', ar: 'شبكة ConvLSTM' },
      Hybrid: { en: 'Hybrid', ar: 'النموذج الهجين Hybrid' },
    } as Record<AccuracyModelKey, { en: string; ar: string }>,
    modelHelpAr: {
      baseline: 'قاعدة المسافة إلى أقرب منطقة مبنية',
      CA: 'انحدار لوجستي بنمط الأتمتة الخلوية',
      ConvLSTM: 'شبكة عصبية تتعلم الأنماط المكانية المتسلسلة زمنياً',
      Hybrid: 'المتوسط الهندسي لخرائط CA وConvLSTM (المستخدم في توقعات 2027-2030)',
    } as Record<AccuracyModelKey, string>,
    metricLabels: {
      F1: { en: 'F1', ar: 'F1' },
      Precision: { en: 'Precision', ar: 'الدقة (Precision)' },
      Recall: { en: 'Recall', ar: 'الاستدعاء (Recall)' },
      FoM_IoU: { en: 'FoM / IoU', ar: 'FoM / IoU' },
      Kappa: { en: 'Kappa', ar: 'كابا (Kappa)' },
      lot_recall: { en: 'Lot recall', ar: 'دقة القطع' },
      matched_type_accuracy: { en: 'Type acc.', ar: 'دقة النوع' },
      count_error: { en: 'Count err.', ar: 'خطأ العدد' },
      growth_pct_error: { en: 'Growth % err.', ar: 'خطأ النمو ٪' },
      type_count_MAE: { en: 'Type MAE', ar: 'متوسط خطأ النوع' },
    } as Record<AccuracyMetricKey, { en: string; ar: string }>,
    metricHelpAr: {
      FoM_IoU: 'تداخل بكسلات المباني الجديدة المتوقعة والحقيقية (0-1، الأعلى أفضل).',
      Precision: 'نسبة البكسلات المتوقعة التي كانت مباني حقيقية فعلاً (0-1).',
      Recall: 'نسبة بكسلات المباني الحقيقية التي اكتشفها النموذج (0-1).',
      F1: 'توازن بين الدقة والاستدعاء (0-1). المقياس الرئيسي لدقة الموقع.',
      Kappa: 'الاتفاق بعد استبعاد الصدفة (-1 إلى 1). القريب من 0 يعني لا يتفوق على الصدفة.',
      count_error: 'العدد المتوقع ناقص الحقيقي للمباني الجديدة (0 مثالي، السالب يعني أقل من الحقيقي).',
      growth_pct_error: 'الخطأ في نسبة النمو بنقاط مئوية (الأقرب إلى 0 أفضل).',
      lot_recall: 'نسبة المباني الجديدة الحقيقية التي تم توقع قطعتها بالضبط (0-1).',
      matched_type_accuracy: 'من بين المباني المطابقة موقعياً، نسبة التي طابقت نوعها الصحيح (0-1).',
      type_count_MAE: 'متوسط الخطأ في عدد المباني لكل نوع (الأقل أفضل).',
    } as Record<AccuracyMetricKey, string>,

    f1ChartTitle: {
      en: 'Exact location score (Mean F1)',
      ar: 'درجة تطابق الموقع الدقيق (متوسط F1)',
    },
    leaderboardTitle: {
      en: 'Model comparison',
      ar: 'مقارنة النماذج',
    },
    fullTableToggle: {
      en: 'Full technical table',
      ar: 'الجدول التفصيلي الكامل',
    },
    statusTiers: {
      low: { en: 'Low (<0.30)', ar: 'منخفض (<0.30)' },
      medium: { en: 'Medium (0.30-0.60)', ar: 'متوسط (0.30-0.60)' },
      high: { en: 'High (>0.60)', ar: 'مرتفع (>0.60)' },
    },
    predVsActualTitle: { en: 'Predicted vs actual by type', ar: 'المتوقع مقابل الفعلي حسب النوع' },
    testYear: { en: 'Year', ar: 'السنة' },
    model: { en: 'Model', ar: 'النموذج' },
    actual: { en: 'Actual', ar: 'الفعلي' },
    predicted: { en: 'Predicted', ar: 'المتوقع' },
    whatThisMeansTitle: { en: 'What this means in plain words', ar: 'ملخص النتائج بلغة مبسطة' },
  },

  howToReadGlossary: [
    {
      term: { en: 'Observed vs Forecast', ar: 'المرصود مقابل التوقع' },
      plain: {
        en: 'Years 2018-2026 show observed synthetic buildings. Years 2027-2030 show predicted buildings added by the Hybrid model.',
        ar: 'تمثل سنوات 2018-2026 المباني المرصودة. وتمثل سنوات 2027-2030 المباني الجديدة المتوقعة بواسطة النموذج الهجين.',
      },
    },
    {
      term: { en: 'Low / Base / High Growth Scenarios', ar: 'سيناريوهات النمو (منخفض / أساسي / مرتفع)' },
      plain: {
        en: 'Controls how many new buildings appear per year: Low = 0.8x the recent yearly rate, Base = 1.0x, High = 1.2x.',
        ar: 'تتحكم في عدد المباني الجديدة سنوياً: منخفض = 0.8× المعدل السنوي، أساسي = 1.0×، مرتفع = 1.2×.',
      },
    },
    {
      term: { en: 'Location Score (Not a Probability)', ar: 'مؤشر الموقع (ليس احتمالاً)' },
      plain: {
        en: 'Ranks how suitable an empty parcel looked to the model compared to other empty parcels. A higher score means preferred order, not an exact % chance.',
        ar: 'يرتب مدى ملاءمة القطعة الفارغة مقارنة بباقي القطع وفق النموذج. القيمة الأعلى تعني أولوية أعلى وليس نسبة احتمال حقيقية.',
      },
    },
    {
      term: { en: 'Type Method (Learned vs Planned-Use)', ar: 'طريقة تحديد النوع' },
      plain: {
        en: 'Shows whether the model learned the building type from nearby patterns or used a fixed zoning constraint.',
        ar: 'يوضح إن كان النموذج استنتج نوع المبنى من النمط المحيط أو طبق قيد استخدام مخطط مسبقاً.',
      },
    },
    {
      term: { en: 'F1, Precision, Recall & Lot Recall', ar: 'مقاييس الدقة (F1 وPrecision وRecall)' },
      plain: {
        en: 'Precision measures how much predicted growth matched real growth; Recall measures how much real growth was caught; F1 balances both. Lot recall checks exact plot matches.',
        ar: 'تقيس Precision دقة البكسلات المتوقعة، وRecall نسبة ما تم اكتشافه من النمو الحقيقي، وF1 يوازن بينهما. وتقيس Lot recall تطابق القطع بدقة.',
      },
    },
    {
      term: { en: 'Validation vs 1-Year vs Recursive Test', ar: 'مجموعات التحقق والاختبار التراكمي' },
      plain: {
        en: 'Validation checks a separate district (R7). 1-year test checks 2025-2026 from real prior maps; recursive feeds 2025 predictions into 2026 so errors can add up.',
        ar: 'يختبر التحقق منطقة أخرى (R7). ويختبر العام الواحد 2025-2026 من الخريطة الحقيقية، بينما يبني التراكمي 2026 على توقعات 2025.',
      },
    },
  ] as GrowthGlossaryItem[],
};

export function tr(obj: { en: string; ar: string }, lang: Language): string {
  return obj[lang];
}
