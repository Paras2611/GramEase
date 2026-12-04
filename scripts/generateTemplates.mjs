import fs from 'fs';
import path from 'path';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  PageOrientation,
  ImageRun,
  ShadingType,
  VerticalAlign,
} from 'docx';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'templates');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Minimal valid 80x80 light gray PNG placeholder (for image tags with Alt Text)
// Base64 of a valid 1x1 light gray PNG (easy-template-x replaces it with uploaded image)
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN89+7dfwAJCgO+n7yQ1AAAAABJRU5ErkJggg==',
  'base64'
);

const FONT = {
  ascii: 'Nirmala UI',
  hAnsi: 'Nirmala UI',
  cs: 'Mangal',
  eastAsia: 'Nirmala UI',
};

function txt(text, opts = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 20, // half-points (20 = 10pt)
    bold: opts.bold ?? false,
    italics: opts.italics ?? false,
    color: opts.color ?? '0F172A',
  });
}

function p(children, opts = {}) {
  return new Paragraph({
    alignment: opts.align ?? AlignmentType.LEFT,
    spacing: { before: opts.before ?? 40, after: opts.after ?? 60 },
    indent: opts.indent ? { firstLine: opts.indent } : undefined,
    border: opts.border,
    children: Array.isArray(children) ? children : [txt(children, opts)],
  });
}

function imgPlaceholder(tagName, width = 75, height = 85) {
  return new ImageRun({
    data: PLACEHOLDER_PNG,
    transformation: { width, height },
    type: 'png',
    altText: {
      title: `{${tagName}}`,
      description: `{${tagName}}`,
      name: `{${tagName}}`,
    },
  });
}

const thinBorder = { style: BorderStyle.SINGLE, size: 6, color: '1E293B' };
const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };
const noBorders = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function cell(children, opts = {}) {
  return new TableCell({
    width: opts.width ? { size: opts.width, type: WidthType.DXA } : undefined,
    columnSpan: opts.colSpan,
    rowSpan: opts.rowSpan,
    borders: opts.noBorder ? noBorders : cellBorders,
    verticalAlign: opts.vAlign ?? VerticalAlign.CENTER,
    shading: opts.shading ? { type: ShadingType.CLEAR, fill: opts.shading } : undefined,
    children: Array.isArray(children) ? children : [p(children, { align: opts.align ?? AlignmentType.LEFT, size: opts.size ?? 18, bold: opts.bold })],
  });
}

// ============================================================================
// 1. 1_Namuna8_Tax_Assessment.docx (Landscape 27-Column Register)
// ============================================================================
async function buildNamuna8() {
  const headersRow1 = [
    { text: 'अ.क्र.', rowSpan: 2 },
    { text: 'रस्त्याचे नाव / गल्लीचे नाव', rowSpan: 2 },
    { text: 'घर क्र. / भुमापन क्र. / गट क्र.', rowSpan: 2 },
    { text: 'मालमत्ता क्रमांक', rowSpan: 2 },
    { text: 'मालकाचे (धारण करणाऱ्याचे) नाव', rowSpan: 2 },
    { text: 'भोगवटा करणाऱ्याचे नाव', rowSpan: 2 },
    { text: 'मालमत्तेचे वर्णन', rowSpan: 2 },
    { text: 'मिळकत बांधकामाचे वय (वर्षे)', rowSpan: 2 },
    { text: 'क्षेत्रफळ चौ.मी / (चौ.फु)', rowSpan: 2 },
    { text: 'रेडीरेकनर दर प्रती चौ.मी', colSpan: 3 },
    { text: 'घसारा दर', rowSpan: 2 },
    { text: 'इमा. वापर भारक', rowSpan: 2 },
    { text: 'भांडवली मूल्य', rowSpan: 2 },
    { text: 'कराचा दर', rowSpan: 2 },
    { text: 'वार्षिक कराची रक्कम (रुपयात)', colSpan: 5 },
    { text: 'अपिलानंतर केलेली दुरुस्ती व निवारण', colSpan: 5 },
    { text: 'नंतर वाढ किंवा घट झालेल्या बाबतीत आदेशाच्या संदर्भात शेरा', rowSpan: 2 },
  ];

  const subHeaders = [
    'जमीन', 'इमारत', 'बांधकाम',
    'इमारत कर', 'दिवा बत्ती कर', 'आरोग्य कर', 'पाणी पट्टी', 'एकूण',
    'इमारत कर', 'दिवा बत्ती कर', 'आरोग्य कर', 'पाणीपट्टी', 'एकूण',
  ];

  const colNumbers = Array.from({ length: 27 }, (_, i) => String(i + 1));

  const loopTags = [
    '{#properties}{srNo}', '{streetName}', '{houseSurveyNo}', '{propertyNo}',
    '{ownerName}', '{occupantName}', '{propertyDesc}', '{buildingAge}',
    '{areaSqm}', '{landRate}', '{buildingRate}', '{constructionRate}',
    '{depreciationRate}', '{usageFactor}', '{capitalValue}', '{taxRate}',
    '{buildingTax}', '{lightTax}', '{healthTax}', '{waterTax}', '{totalTax}',
    '{revBuildingTax}', '{revLightTax}', '{revHealthTax}', '{revWaterTax}', '{revTotalTax}',
    '{remarks}{/properties}',
  ];

  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: headersRow1.map(h =>
          cell(h.text, {
            rowSpan: h.rowSpan,
            colSpan: h.colSpan,
            align: AlignmentType.CENTER,
            size: 13,
            bold: true,
            shading: 'F1F5F9',
          })
        ),
      }),
      new TableRow({
        children: subHeaders.map(sh =>
          cell(sh, { align: AlignmentType.CENTER, size: 12, bold: true, shading: 'F1F5F9' })
        ),
      }),
      new TableRow({
        children: colNumbers.map(n =>
          cell(n, { align: AlignmentType.CENTER, size: 12, bold: true, shading: 'E2E8F0' })
        ),
      }),
      new TableRow({
        children: loopTags.map(tag =>
          cell(tag, { align: AlignmentType.CENTER, size: 13 })
        ),
      }),
    ],
  });

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: { orientation: PageOrientation.LANDSCAPE },
          margin: { top: 450, right: 450, bottom: 450, left: 450 },
        },
      },
      children: [
        p('नमुना ८ नियम', { align: AlignmentType.CENTER, size: 28, bold: true }),
        p('सन. {assessmentYearFrom} ते {assessmentYearTo} साठी कर आकारणी नोंदवही          पान नंबर : {pageNo}', {
          align: AlignmentType.CENTER, size: 22, bold: true,
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('ग्रामपंचायत : {village}', { noBorder: true, bold: true, size: 20 }),
                cell('तालुका : {taluka}', { noBorder: true, align: AlignmentType.CENTER, bold: true, size: 20 }),
                cell('जिल्हा : {district}', { noBorder: true, align: AlignmentType.RIGHT, bold: true, size: 20 }),
              ],
            }),
          ],
        }),
        table,
        p('सदरचा उतारा हा मालकी हक्काचा नसून कर आकारणीचा आहे. सदरच्या उताऱ्यावरुन खरेदी विक्रीचा व्यवहार झालेस त्यास ग्रामपंचायत जबाबदार राहणार नाही.', {
          before: 140, size: 17,
        }),
        p('शासन परिपत्रक क्र. VTM२६०३ / प्र.क्र.२७६८ / पं.रा.४ दि २० नोव्हेंबर २००३ नुसार ग्रामीण भागातील घरांची नोंदणी पती-पत्नी यांच्या संयुक्त नावे करण्याबाबत निर्देशित करण्यात आलेले आहे.', {
          size: 17,
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('जावक क्रमांक :- {dispatchNo}', { noBorder: true, bold: true, size: 18 }),
                cell('येणे प्रमाणे उतारा दिला असे दिनांक :- {issueDate}', { noBorder: true, align: AlignmentType.CENTER, bold: true, size: 18 }),
                cell([
                  p([imgPlaceholder('officerSign', 90, 40)], { align: AlignmentType.RIGHT }),
                  p('ग्रामविकास अधिकारी', { align: AlignmentType.RIGHT, bold: true, size: 18 }),
                  p('ग्रामपंचायत {village}, ता. {taluka}, जि. {district}', { align: AlignmentType.RIGHT, size: 17 }),
                ], { noBorder: true }),
              ],
            }),
          ],
        }),
      ],
    }],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(OUT_DIR, '1_Namuna8_Tax_Assessment.docx'), buf);
}

// ============================================================================
// 2, 5, 6. Letterhead Templates (Business, Population, Residence)
// ============================================================================
async function buildLetterhead({ filename, isPopulation = false, isBusiness = false }) {
  const addressee = isPopulation ? 'मा. ग्रामविकास अधिकारी सौ,' : 'मा. सरपंच सौ,';
  const signatory = isPopulation ? 'ग्रामविकास अधिकारी' : 'सरपंच';
  const bodyParas = isPopulation
    ? [
        p('दाखला देण्यात येतो की, मौजे {village} ग्रामपंचायतीची लोकसंख्या सन २०११ च्या जनगणनेनुसार {populationCount} इतकी आहे.', {
          indent: 720, size: 24, before: 160, after: 120,
        }),
        p('म्हणून सदरचा दाखला {applicantName} यांच्या मागणी अर्जावरुन दिला असे.', {
          indent: 720, size: 24, after: 200,
        }),
      ]
    : isBusiness
    ? [
        p('दाखला देण्यात येतो की, श्री./सौ. {applicantName} हे मौजे {village}, ता. {taluka}, जि. {district} येथील रहिवाशी असून त्यांचा {businessName} या नावाने {businessType} व्यवसाय चालू आहे.', {
          indent: 720, size: 24, before: 160, after: 120,
        }),
        p('म्हणून सदरचा दाखला दिला असे.', {
          indent: 720, size: 24, after: 200,
        }),
      ]
    : [
        p('दाखला देण्यात येतो की, श्री./सौ. {applicantName} ह्या/हे मौजे {village}, ता. {taluka}, जि. {district} येथील रहिवाशी आहेत.', {
          indent: 720, size: 24, before: 160, after: 120,
        }),
        p('म्हणून सदरचा दाखला आधारकार्ड नं. {aadhaarNo} वरुन दिला असे.', {
          indent: 720, size: 24, after: 200,
        }),
      ];

  const doc = new Document({
    sections: [{
      properties: {
        page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } },
      },
      children: [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell(!isPopulation && !isBusiness ? [p([imgPlaceholder('applicantPhoto', 70, 80)])] : '', { noBorder: true, width: 1500 }),
                cell([
                  p('ग्रामपंचायत {village}', { align: AlignmentType.CENTER, size: 36, bold: true }),
                  p('ता. {taluka}, जि. {district}', { align: AlignmentType.CENTER, size: 24, bold: true }),
                ], { noBorder: true, width: 6500 }),
                cell('स्थापना {estDate}', { noBorder: true, align: AlignmentType.RIGHT, size: 18, bold: true, width: 1800 }),
              ],
            }),
          ],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell([
                  p('mail - {panchayatEmail}', { size: 18 }),
                  p('सरपंच - {sarpanchName}', { size: 18 }),
                  p('उपसरपंच - {upSarpanchName}', { size: 18 }),
                  ...(isPopulation ? [p('ग्रामविकास अधिकारी - {gramVikasAdhikariName}', { size: 18 })] : []),
                ], { noBorder: true }),
                cell([
                  p('Website - {panchayatWebsite}', { align: AlignmentType.RIGHT, size: 18 }),
                  p('फोन नं - {panchayatPhone}', { align: AlignmentType.RIGHT, size: 18 }),
                ], { noBorder: true }),
              ],
            }),
          ],
        }),
        p('', { border: { bottom: { style: BorderStyle.DOUBLE, size: 8, color: '0F172A' } }, after: 160 }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('जा.क्र. {outwardNo} / {year}', { noBorder: true, bold: true, size: 22 }),
                cell('दि. {issueDate}', { noBorder: true, align: AlignmentType.RIGHT, bold: true, size: 22 }),
              ],
            }),
          ],
        }),
        p(addressee, { before: 200, size: 24, bold: true }),
        p('ग्रामपंचायत {village}, ता. {taluka}, जि. {district}.', { indent: 720, size: 24, bold: true }),
        p('यांजकडून ........', { align: AlignmentType.RIGHT, size: 22, after: 200 }),
        ...bodyParas,
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('', { noBorder: true }),
                cell([
                  p([imgPlaceholder('officerSign', 95, 42)], { align: AlignmentType.CENTER }),
                  p(signatory, { align: AlignmentType.CENTER, bold: true, size: 22 }),
                  p('ग्रामपंचायत {village}', { align: AlignmentType.CENTER, size: 20 }),
                  p('ता. {taluka}, जि. {district}', { align: AlignmentType.CENTER, size: 20 }),
                ], { noBorder: true, width: 3500 }),
              ],
            }),
          ],
        }),
      ],
    }],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
}

// ============================================================================
// 3 & 4. Birth & Death Certificates (Form-5 / Form-6 Bilingual)
// ============================================================================
async function buildVitalCertificate({ filename, isBirth }) {
  const formLabel = isBirth ? 'नमुना-5 / Form-5' : 'नमुना-6 / Form-6';
  const titleText = isBirth ? 'जन्म प्रमाणपत्र / BIRTH CERTIFICATE' : 'मृत्यू प्रमाणपत्र / DEATH CERTIFICATE';
  const marRecordType = isBirth ? 'जन्माच्या' : 'मृत्यूच्या';
  const engRecordType = isBirth ? 'record of birth' : 'records of Death';

  const leftFields = isBirth
    ? [
        'बाळाचे पूर्ण नाव : {applicantName}',
        'आधार क्रमांक : {childAadhaar}',
        'Name of child : {applicantName}',
        'Aadhaar No.: {childAadhaar}',
      ]
    : [
        'मृताचे पूर्ण नाव : {applicantName}',
        'आधार क्रमांक : {deceasedAadhaar}',
        'Name of Deceased: {applicantName}',
        'Aadhaar No. : {deceasedAadhaar}',
      ];

  const dateLeft = isBirth
    ? ['जन्म दिनांक : {dateOfBirth}', 'Date of Birth : {dateOfBirth}']
    : ['मृत्यू दिनांक : {dateOfDeath}', 'Date of Death : {dateOfDeath}'];

  const placeRight = isBirth
    ? ['जन्माचे ठिकाण : {placeOfBirth}', 'Place of Birth : {placeOfBirth}']
    : ['मृत्यूचे ठिकाण : {placeOfDeath}', 'Place of Death: {placeOfDeath}'];

  const fatherRight = isBirth
    ? ['वडिलांचे पूर्ण नाव : {fatherName}', 'आधार क्रमांक : {fatherAadhaar}', 'Full Name of father: {fatherName}', 'Aadhaar No.: {fatherAadhaar}']
    : ['वडिलांचे/पतीचे पूर्ण नाव : {fatherOrSpouseName}', 'आधार क्रमांक : {fatherAadhaar}', 'Full Name of father /Husband : {fatherOrSpouseName}', 'Aadhaar No. : {fatherAadhaar}'];

  const addrLeft = isBirth
    ? ['बाळाचे जन्मवेळी आई वडिलांचा पत्ता :', 'Address of parents at the time of birth :', '{addressAtBirth}']
    : ['मयत व्यक्तीचा मृत्यूसमयीचा पत्ता :', 'Address of the Deceased at the time of death :', '{addressAtDeath}'];

  const addrRight = isBirth
    ? ['आई वडिलांचा कायमचा पत्ता :', 'Permanent address of parents :', '{permanentAddress}']
    : ['मयत व्यक्तीचा कायमचा पत्ता :', 'Permanent address of the deceased :', '{permanentAddress}'];

  const gridTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          cell(leftFields.map(l => p(l, { size: 18 })), { noBorder: true }),
          cell([p('लिंग : {genderMarathi}', { size: 18 }), p('Sex : {gender}', { size: 18 })], { noBorder: true }),
        ],
      }),
      new TableRow({
        children: [
          cell(dateLeft.map(l => p(l, { size: 18 })), { noBorder: true }),
          cell(placeRight.map(l => p(l, { size: 18 })), { noBorder: true }),
        ],
      }),
      new TableRow({
        children: [
          cell([
            p('आईचे पूर्ण नाव : {motherName}', { size: 18 }),
            p('आधार क्रमांक : {motherAadhaar}', { size: 18 }),
            p('Full Name of mother: {motherName}', { size: 18 }),
            p('Aadhaar No.: {motherAadhaar}', { size: 18 }),
          ], { noBorder: true }),
          cell(fatherRight.map(l => p(l, { size: 18 })), { noBorder: true }),
        ],
      }),
      new TableRow({
        children: [
          cell(addrLeft.map(l => p(l, { size: 18 })), { noBorder: true }),
          cell(addrRight.map(l => p(l, { size: 18 })), { noBorder: true }),
        ],
      }),
      new TableRow({
        children: [
          cell([
            p('नोंदणी क्रमांक : {registrationNo}', { size: 18 }),
            p('Registration. No: {registrationNo}', { size: 18 }),
            p('शेरा : {remarks}', { size: 18 }),
          ], { noBorder: true }),
          cell([
            p('नोंदणी दिनांक : {registrationDate}', { size: 18 }),
            p('Date of Registration: {registrationDate}', { size: 18 }),
            p('Remarks (if any): {remarks}', { size: 18 }),
          ], { noBorder: true }),
        ],
      }),
    ],
  });

  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 540, right: 540, bottom: 540, left: 540 } } },
      children: [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('प्रमाणपत्र क्रमांक / certificate no. {certificateNo}', { noBorder: true, size: 17, bold: true }),
                cell('जावक क्रमांक - {dispatchNo}', { noBorder: true, align: AlignmentType.CENTER, size: 17, bold: true }),
                cell(formLabel, { noBorder: true, align: AlignmentType.RIGHT, size: 17, bold: true }),
              ],
            }),
          ],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell([
                  p('महाराष्ट्र शासन', { align: AlignmentType.CENTER, size: 24, bold: true }),
                  p('GOVERNMENT OF MAHARASHTRA', { align: AlignmentType.CENTER, size: 22, bold: true }),
                  p('आरोग्य विभाग / HEALTH DEPARTMENT', { align: AlignmentType.CENTER, size: 20, bold: true }),
                  p('प्रमाणपत्र निर्गमित करणाऱ्या स्थानिक क्षेत्राचे नाव', { align: AlignmentType.CENTER, size: 18 }),
                  p('Name of local body issuing Certificates: {village}', { align: AlignmentType.CENTER, size: 18, bold: true }),
                ], { shading: 'F8FAFC' }),
              ],
            }),
          ],
        }),
        p(titleText, { align: AlignmentType.CENTER, size: 24, bold: true, before: 120 }),
        p('(जन्म व मृत्यू नोंदणी अधिनियम, १९६९ च्या कलम १२/१७ व महाराष्ट्र जन्म आणि मृत्यू नोंदणी नियम २००० चे नियम ८/१३ अन्वये देण्यात आले आहे.)', {
          align: AlignmentType.CENTER, size: 16,
        }),
        p('(Issued under section 12/17 of the Registration of Birth & Death Act, 1969 and Rule 8/13 of the Maharashtra Registration of Birth and Death Rules 2000)', {
          align: AlignmentType.CENTER, size: 16, after: 120,
        }),
        p(`प्रमाणित करण्यात येत आहे की खालील माहिती ${marRecordType} मूळ अभिलेखाच्या नोंदवहीतून घेण्यात आली आहे. ज्याचा की (स्थानिक क्षेत्र). {village}, तालुका. {taluka}, जि. {district}, महाराष्ट्र राज्य च्या नोंदवहीत उल्लेख आहे.`, {
          size: 18,
        }),
        p(`This is to certify that the following information has been taken from the original ${engRecordType} which is in the register of (local area / local body) {village} of Tahsil/Block {taluka} of District {district} of Maharashtra State.`, {
          size: 18, after: 140,
        }),
        gridTable,
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell([
                  p('प्रमाणपत्र दिल्याचा दि : {issueDate}', { size: 18, bold: true }),
                  p('Date of issue: {issueDate}', { size: 18, bold: true }),
                  p('शिक्का / seal', { before: 140, size: 18, bold: true }),
                ], { noBorder: true }),
                cell([
                  p([imgPlaceholder('officerSign', 95, 42)], { align: AlignmentType.RIGHT }),
                  p('REGISTRAR / निबंधक', { align: AlignmentType.RIGHT, bold: true, size: 18 }),
                  p('Birth, Death & Marriage Registration Officer', { align: AlignmentType.RIGHT, size: 17 }),
                  p('ग्रामपंचायत {village}, ता. {taluka}, जि. {district}', { align: AlignmentType.RIGHT, bold: true, size: 17 }),
                ], { noBorder: true }),
              ],
            }),
          ],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('प्रत्येक जन्म आणि मृत्यूची नोंदणी करणे आवश्यक आहे.', { noBorder: true, size: 17, bold: true }),
                cell('"Ensure Registration of every Birth & Death"', { noBorder: true, align: AlignmentType.RIGHT, size: 17, bold: true }),
              ],
            }),
          ],
        }),
      ],
    }],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
}

// ============================================================================
// 7. 7_Marriage_Certificate.docx (नमुना "ई" / Form "E" + Photos + Witnesses)
// ============================================================================
async function buildMarriageCertificate() {
  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 540, right: 540, bottom: 540, left: 540 } } },
      children: [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell([p([imgPlaceholder('groomPhoto', 75, 90)], { align: AlignmentType.CENTER })], { noBorder: true, width: 1800 }),
                cell([
                  p('महाराष्ट्र शासन', { align: AlignmentType.CENTER, size: 22, bold: true }),
                  p('भाग चार-ब) महाराष्ट्र शासन राजपत्र, मे 20, 1999/ वैशाख 30, शके 1921', { align: AlignmentType.CENTER, size: 16 }),
                  p('नमुना "ई" / FORM "E"', { align: AlignmentType.CENTER, size: 22, bold: true }),
                  p('विवाह नोंदणीचे प्रमाणपत्र', { align: AlignmentType.CENTER, size: 24, bold: true }),
                  p('CERTIFICATE OF REGISTRATION OF MARRIAGE', { align: AlignmentType.CENTER, size: 20, bold: true }),
                  p('(पहा कलम ६ (१) आणि नियम ५) / (See Section 6 (1) and Rule 5)', { align: AlignmentType.CENTER, size: 16 }),
                ], { noBorder: true, width: 6200 }),
                cell([p([imgPlaceholder('bridePhoto', 75, 90)], { align: AlignmentType.CENTER })], { noBorder: true, width: 1800 }),
              ],
            }),
          ],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell([p('जावक क्रमांक:- {dispatchNo}', { size: 18, bold: true }), p('Dispatch No:- {dispatchNo}', { size: 18, bold: true })], { noBorder: true }),
                cell([p('दा.क्र.:- {certificateNo}', { align: AlignmentType.RIGHT, size: 18, bold: true }), p('Cert No:- {certificateNo}', { align: AlignmentType.RIGHT, size: 18, bold: true })], { noBorder: true }),
              ],
            }),
          ],
        }),
        p('प्रमाणित करण्यात येते की, / Certified that the marriage between', { before: 120, size: 19, bold: true }),
        p('पतीचे नाव :- {husbandName} (आधार क्रमांक :- {husbandAadhaar}) राहणार - {husbandAddress} आणि', { size: 19 }),
        p('Husband Name :- {husbandName} (Aadhaar No :- {husbandAadhaar}) Residing at {husbandAddress}. and', { size: 19 }),
        p('पत्नीचे नाव :- {wifeName} (आधार क्रमांक :- {wifeAadhaar}) राहणार - {wifeAddress}.', { before: 80, size: 19 }),
        p('Wife Name :- {wifeName} (Aadhaar No.:- {wifeAadhaar}) Residing at {wifeAddress}.', { size: 19 }),
        p('यांचा विवाह दिनांक :- {marriageDate} रोजी {marriagePlace} येथे (ठिकाणी) विवाह विधी संपन्न झाला.', { before: 80, size: 19 }),
        p('Solemnized on Marriage Date :- {marriageDate} at {marriagePlace}.', { size: 19 }),
        p('त्यांची महाराष्ट्र विवाह मंडळाचे विनियमन आणि विवाह नोंद विधेयक, १९९८ अन्वये ठेवण्यात आलेल्या नोंदवहीच्या खंड क्रमांक {volumeNo} च्या अनुक्रमांक:- {serialNo} वर दिनांक :- {registrationDate} रोजी माझ्याकडून नोंदणी करण्यात आली आहे.', { before: 80, size: 18 }),
        p('Registered of Marriages maintained under the Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act 1998 of volume {volumeNo} at Serial No. {serialNo} On- {registrationDate} registered by me.', { size: 18, after: 120 }),
        p('साक्षीदार तपशील / Witnesses:', { size: 18, bold: true }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('अ.क्र.', { bold: true, size: 17, shading: 'F1F5F9', width: 900 }),
                cell('साक्षीदाराचे नाव / Witness Name', { bold: true, size: 17, shading: 'F1F5F9', width: 4000 }),
                cell('पत्ता / Address', { bold: true, size: 17, shading: 'F1F5F9' }),
              ],
            }),
            new TableRow({
              children: [
                cell('{#witnesses}{witnessSr}', { size: 17 }),
                cell('{witnessName}', { size: 17 }),
                cell('{witnessAddress}{/witnesses}', { size: 17 }),
              ],
            }),
          ],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell([
                  p('ठिकाण : {village} | Place : {village}', { size: 18, bold: true }),
                  p('दिनांक : {issueDate} | Date : {issueDate}', { size: 18, bold: true }),
                  p('शिक्का / Seal', { before: 100, size: 18, bold: true }),
                ], { noBorder: true }),
                cell([
                  p([imgPlaceholder('officerSign', 95, 42)], { align: AlignmentType.RIGHT }),
                  p('निबंधक / REGISTRAR', { align: AlignmentType.RIGHT, bold: true, size: 18 }),
                  p('विवाह नोंदणी अधिकारी / Registrar of Marriage Grampanchayat Officer', { align: AlignmentType.RIGHT, size: 17 }),
                  p('ग्रामपंचायत {village}, ता. {taluka}, जि. {district}', { align: AlignmentType.RIGHT, bold: true, size: 17 }),
                ], { noBorder: true }),
              ],
            }),
          ],
        }),
      ],
    }],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(OUT_DIR, '7_Marriage_Certificate.docx'), buf);
}

async function main() {
  await buildNamuna8();
  await buildLetterhead({ filename: '2_Business_Certificate.docx', isBusiness: true });
  await buildVitalCertificate({ filename: '3_Death_Certificate.docx', isBirth: false });
  await buildVitalCertificate({ filename: '4_Birth_Certificate.docx', isBirth: true });
  await buildLetterhead({ filename: '5_Population_Certificate.docx', isPopulation: true });
  await buildLetterhead({ filename: '6_Residence_Certificate.docx' });
  await buildMarriageCertificate();
  console.log('✅ Generated all 7 official .docx templates in public/templates/');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
