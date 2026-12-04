import { TemplateHandler, MimeType } from 'easy-template-x';

export const BUILTIN_TEMPLATES = [
  {
    id: 'namuna8',
    file: '1_Namuna8_Tax_Assessment.docx',
    title: 'Namuna 8 Tax Assessment',
    marathiTitle: 'नमुना ८ नियम (कर आकारणी नोंदवही)',
    description: '27-column Property & House Ownership Tax Assessment Register (Landscape A4)',
    badge: 'Property / Tax',
  },
  {
    id: 'business',
    file: '2_Business_Certificate.docx',
    title: 'Business Certificate',
    marathiTitle: 'व्यवसाय दाखला',
    description: 'Official Gram Panchayat Sarpanch letterhead certifying local business/trade',
    badge: 'Trade / Business',
  },
  {
    id: 'death',
    file: '3_Death_Certificate.docx',
    title: 'Death Certificate',
    marathiTitle: 'मृत्यू प्रमाणपत्र (Form-6)',
    description: 'Bilingual Maharashtra Health Dept Death Certificate under RBD Act 1969',
    badge: 'Vital Record',
  },
  {
    id: 'birth',
    file: '4_Birth_Certificate.docx',
    title: 'Birth Certificate',
    marathiTitle: 'जन्म प्रमाणपत्र (नमुना-5 / Form-5)',
    description: 'Bilingual Maharashtra Health Dept Birth Certificate under RBD Act 1969',
    badge: 'Vital Record',
  },
  {
    id: 'population',
    file: '5_Population_Certificate.docx',
    title: 'Population Certificate',
    marathiTitle: 'लोकसंख्या दाखला',
    description: 'Gram Vikas Adhikari letterhead certifying village 2011 census population',
    badge: 'Census / Admin',
  },
  {
    id: 'residence',
    file: '6_Residence_Certificate.docx',
    title: 'Residence / Citizenship Certificate',
    marathiTitle: 'रहिवाशी दाखला',
    description: 'Official Sarpanch letterhead certifying village residence with Aadhaar & photo',
    badge: 'Residence',
  },
  {
    id: 'marriage',
    file: '7_Marriage_Certificate.docx',
    title: 'Marriage Certificate',
    marathiTitle: 'विवाह नोंदणी प्रमाणपत्र (नमुना "ई" / Form-E)',
    description: 'Bilingual Marriage Registration Certificate with Groom/Bride photos & witnesses',
    badge: 'Marriage',
  },
];

export const COMMON_SHARED_FIELDS = new Set([
  'village',
  'taluka',
  'district',
  'state',
  'issueDate',
  'sarpanchName',
  'upSarpanchName',
  'gramVikasAdhikariName',
  'panchayatEmail',
  'panchayatPhone',
  'panchayatWebsite',
  'estDate',
]);

export function formatTagLabel(tagName) {
  if (!tagName) return '';
  return tagName
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function inferFieldType(tagName, rawTag) {
  if (rawTag && !rawTag.xmlTextNode) {
    return 'image';
  }
  if (/(photo|sign|signature|seal|logo|image)/i.test(tagName)) {
    return 'image';
  }
  if (/date/i.test(tagName)) {
    return 'date';
  }
  return 'text';
}

export async function fetchBuiltInTemplate(filename) {
  const url = `/templates/${filename}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Template "${filename}" could not be loaded (HTTP ${response.status}).`);
  }
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    throw new Error(`Template "${filename}" is missing in /public/templates/.`);
  }
  return await response.blob();
}

/**
 * Inspects a .docx Blob using TemplateHandler.parseTags() and returns
 * structured top-level fields and repeatable loop sections.
 */
export async function parseTemplateSchema(blob) {
  const handler = new TemplateHandler();
  const tags = await handler.parseTags(blob);

  const fields = [];
  const seenFields = new Set();
  const loops = [];
  const loopMap = new Map();
  const loopStack = [];

  for (const tag of tags) {
    const name = (tag.name || '').trim();
    if (!name) continue;

    if (tag.disposition === 'Open') {
      if (!loopMap.has(name)) {
        const loopObj = {
          name,
          label: formatTagLabel(name),
          fields: [],
          _seen: new Set(),
        };
        loopMap.set(name, loopObj);
        loops.push(loopObj);
      }
      loopStack.push(name);
      continue;
    }

    if (tag.disposition === 'Close') {
      if (loopStack.length > 0) {
        loopStack.pop();
      }
      continue;
    }

    // SelfClosed tag
    const fieldType = inferFieldType(name, tag);
    const fieldDef = {
      name,
      label: formatTagLabel(name),
      type: fieldType,
    };

    if (loopStack.length > 0) {
      const currentLoopName = loopStack[loopStack.length - 1];
      const loopObj = loopMap.get(currentLoopName);
      if (loopObj && !loopObj._seen.has(name)) {
        loopObj._seen.add(name);
        loopObj.fields.push(fieldDef);
      }
    } else if (!seenFields.has(name)) {
      seenFields.add(name);
      fields.push(fieldDef);
    }
  }

  return {
    fields,
    loops: loops.map(({ name, label, fields: lf }) => ({ name, label, fields: lf })),
    totalRawTags: tags.length,
  };
}

async function fileToImageData(fileOrObj, tagName) {
  const file = fileOrObj?.file || fileOrObj;
  if (!(file instanceof Blob)) return null;

  const buffer = await file.arrayBuffer();
  const isPng = file.type === 'image/png' || (file.name && file.name.toLowerCase().endsWith('.png'));
  const isSignature = /sign|signature/i.test(tagName);

  return {
    _type: 'image',
    source: buffer,
    format: isPng ? MimeType.Png : MimeType.Jpeg,
    width: isSignature ? 110 : 85,
    height: isSignature ? 45 : 100,
  };
}

async function prepareTemplateData(formData, schema) {
  const result = {};
  const imageFieldSet = new Set(
    schema.fields.filter((f) => f.type === 'image').map((f) => f.name)
  );

  for (const field of schema.fields) {
    const val = formData[field.name];
    if (imageFieldSet.has(field.name)) {
      const imgData = val ? await fileToImageData(val, field.name) : null;
      if (imgData) {
        result[field.name] = imgData;
      }
    } else {
      result[field.name] = val !== undefined && val !== null ? String(val) : '';
    }
  }

  for (const loop of schema.loops) {
    const rows = Array.isArray(formData[loop.name]) ? formData[loop.name] : [];
    const preparedRows = [];
    for (const row of rows) {
      const preparedRow = {};
      for (const lf of loop.fields) {
        const val = row?.[lf.name];
        if (lf.type === 'image') {
          const imgData = val ? await fileToImageData(val, lf.name) : null;
          if (imgData) preparedRow[lf.name] = imgData;
        } else {
          preparedRow[lf.name] = val !== undefined && val !== null ? String(val) : '';
        }
      }
      preparedRows.push(preparedRow);
    }
    result[loop.name] = preparedRows.length > 0 ? preparedRows : [{}];
  }

  return result;
}

export function getPanchayatInitials(panchayatName) {
  const words = String(panchayatName || 'GP')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'GP';
  return words.map((w) => w[0].toUpperCase()).join('');
}

export async function generateAndDownloadDocx(templateBlob, formData, schema, certificateType, panchayatInitials = '') {
  const handler = new TemplateHandler();
  const data = await prepareTemplateData(formData, schema);
  const outputBlob = await handler.process(templateBlob, data);

  const applicantRaw =
    formData.applicantName ||
    formData.husbandName ||
    formData.properties?.[0]?.ownerName ||
    'Citizen';

  const safeInitials = String(panchayatInitials || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const safeType = String(certificateType || 'Certificate').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeApplicant = String(applicantRaw).trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_\u0900-\u097F-]/g, '') || 'Document';
  const today = new Date().toISOString().split('T')[0];
  const prefix = safeInitials ? `${safeInitials}_` : '';
  const fileName = `${prefix}${safeType}_${safeApplicant}_${today}.docx`;

  const url = URL.createObjectURL(outputBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return fileName;
}

export function getSampleData(templateId) {
  const today = new Date().toISOString().split('T')[0];
  const base = {
    village: 'बोरगाव',
    taluka: 'वाळवा',
    district: 'सांगली',
    state: 'Maharashtra',
    estDate: '१५/०१/१९४१',
    issueDate: today,
    year: '२०२६',
    outwardNo: '१४२',
    dispatchNo: '5683431801670',
    certificateNo: 'GP-2026-0042',
    sarpanchName: 'श्री. जितेंद्र पाटील',
    upSarpanchName: 'श्री. सचिन देसाई',
    gramVikasAdhikariName: 'श्री. आर. पी. राजपूत',
    panchayatEmail: 'panchayat@gramease.gov.in',
    panchayatPhone: '02342-246400',
    panchayatWebsite: 'https://gramease.gov.in',
  };

  switch (templateId) {
    case 'namuna8':
      return {
        ...base,
        assessmentYearFrom: '२०२३-२०२४',
        assessmentYearTo: '२०२६-२०२७',
        pageNo: '१',
        properties: [
          {
            srNo: '१८९',
            streetName: 'मुख्य रस्ता',
            houseSurveyNo: 'गट क्र. ११२',
            propertyNo: '१०६',
            ownerName: 'श्रीमती छायाबाई देशमुख / श्री. संजय देशमुख',
            occupantName: 'खुद्द',
            propertyDesc: 'इतर पक्के घर (दगड विटांचे सिमेंटचे घर) १७.६ x १७.६ पहिला मजला',
            buildingAge: '२००४',
            areaSqm: '२९.७४ (३२०.०६ चौ.फु)',
            landRate: '०४००',
            buildingRate: '',
            constructionRate: '१६८५३',
            depreciationRate: '०.८',
            usageFactor: '१',
            capitalValue: '३९९६६५',
            taxRate: '०.७५',
            buildingTax: '३००',
            lightTax: '३०',
            healthTax: '३०',
            waterTax: '०',
            totalTax: '३६०',
            revBuildingTax: '',
            revLightTax: '',
            revHealthTax: '',
            revWaterTax: '',
            revTotalTax: '',
            remarks: 'ठराव क्र. १२(१२) नुसार नोंद मंजूर.',
          },
        ],
      };
    case 'business':
      return {
        ...base,
        applicantName: 'श्री. अनिल शंकर जाधव',
        businessName: 'सह्याद्री डेअरी अँड अ‍ॅग्रो फार्म',
        businessType: 'दुग्ध व्यवसाय',
      };
    case 'death':
      return {
        ...base,
        applicantName: 'श्री. तुकाराम महादेव कुलकर्णी',
        deceasedAadhaar: 'XXXX-XXXX-4521',
        gender: 'MALE',
        genderMarathi: 'पुरुष',
        dateOfDeath: '2025-11-18',
        placeOfDeath: 'बोरगाव (Primary Health Centre)',
        motherName: 'श्रीमती लक्ष्मीबाई कुलकर्णी',
        motherAadhaar: 'XXXX-XXXX-8812',
        fatherOrSpouseName: 'श्री. महादेव कुलकर्णी',
        fatherAadhaar: 'XXXX-XXXX-1290',
        addressAtDeath: 'रा. बोरगाव, ता. वाळवा, जि. सांगली',
        permanentAddress: 'रा. बोरगाव, ता. वाळवा, जि. सांगली',
        registrationNo: '08',
        registrationDate: '2025-11-20',
        remarks: 'नोंदणी प्रमाणित',
      };
    case 'birth':
      return {
        ...base,
        applicantName: 'आरव संजय पाटील',
        childAadhaar: 'N/A',
        gender: 'MALE',
        genderMarathi: 'पुरुष',
        dateOfBirth: '2026-01-15',
        placeOfBirth: 'HOUSE / प्राथमिक आरोग्य केंद्र बोरगाव',
        motherName: 'सौ. पूजा संजय पाटील',
        motherAadhaar: 'XXXX-XXXX-3410',
        fatherName: 'श्री. संजय विठ्ठल पाटील',
        fatherAadhaar: 'XXXX-XXXX-7782',
        addressAtBirth: 'रा. बोरगाव, ता. वाळवा, जि. सांगली',
        permanentAddress: 'रा. बोरगाव, ता. वाळवा, जि. सांगली',
        registrationNo: '44',
        registrationDate: '2026-01-19',
        remarks: '',
      };
    case 'population':
      return {
        ...base,
        populationCount: '१५२२९',
        applicantName: 'सौ. विजयालक्ष्मी जगताप',
      };
    case 'residence':
      return {
        ...base,
        applicantName: 'सौ. माधुरी गणेश कांबळे',
        aadhaarNo: '४८२२ १७८२ ४९१६',
      };
    case 'marriage':
      return {
        ...base,
        husbandName: 'Kiran Birappa Pawar',
        husbandAadhaar: '2821-1645-5617',
        husbandAddress: 'A/P-Borgaon, Tal-Walwa, Dist-Sangli',
        wifeName: 'Laxmi Siddharam Shinde',
        wifeAadhaar: '3352-4732-1152',
        wifeAddress: 'A/P-Nagansur, Tal-Akkalkot, Dist-Solapur',
        marriageDate: '2024-12-27',
        marriagePlace: 'घरी / Home',
        volumeNo: '7',
        serialNo: '24',
        registrationDate: today,
        witnesses: [
          { witnessSr: '1', witnessName: 'श्री. रमेश पांडुरंग कदम', witnessAddress: 'रा. बोरगाव, ता. वाळवा, जि. सांगली' },
          { witnessSr: '2', witnessName: 'श्री. सुरेश बाळकृष्ण मोरे', witnessAddress: 'रा. बोरगाव, ता. वाळवा, जि. सांगली' },
        ],
      };
    default:
      return base;
  }
}
