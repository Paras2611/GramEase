# GramEase Official `.docx` Certificate Templates

This directory contains the 7 standard Gram Panchayat & Municipal Word (`.docx`) templates used by the client-side `easy-template-x` generator.

> **Important Unicode Rule:** All Marathi text and `{placeholder}` tags inside `.docx` templates **must** use Unicode fonts (such as **Noto Sans Devanagari**, **Mangal**, or **Nirmala UI**). Do not use legacy non-Unicode encodings like Kruti Dev or Shivaji.

---

## Image Placeholder Setup (Alt Text)

For image tags (`{applicantPhoto}`, `{groomPhoto}`, `{bridePhoto}`, `{officerSign}`), `easy-template-x` replaces a dummy placeholder image whose **Alt Text** matches the tag name:

1. Insert any small placeholder image (`.png` or `.jpg`) into the Word document at the desired position and size.
2. Right-click the image &rarr; **View Alt Text...** (MS Word) or **Properties &rarr; Options &rarr; Alternative Text** (LibreOffice Writer).
3. Set the Alt Text **Description / Title** to the exact tag with curly braces, e.g. `{groomPhoto}` or `{officerSign}`.

---

## Standard Templates & `{tag}` Reference

### 1. `1_Namuna8_Tax_Assessment.docx` (नमुना ८ नियम — कर आकारणी नोंदवही)
- **Layout:** Landscape A4, 27-column statutory register table.
- **Header & Footer Tags:**
  - `{assessmentYearFrom}`, `{assessmentYearTo}`, `{pageNo}`, `{village}`, `{taluka}`, `{district}`, `{dispatchNo}`, `{issueDate}`
- **Image Tag:** `{officerSign}` (Gram Vikas Adhikari signature)
- **Repeatable Loop (`{#properties} ... {/properties}`):**
  - `{srNo}`, `{streetName}`, `{houseSurveyNo}`, `{propertyNo}`, `{ownerName}`, `{occupantName}`, `{propertyDesc}`, `{buildingAge}`, `{areaSqm}`, `{landRate}`, `{buildingRate}`, `{constructionRate}`, `{depreciationRate}`, `{usageFactor}`, `{capitalValue}`, `{taxRate}`, `{buildingTax}`, `{lightTax}`, `{healthTax}`, `{waterTax}`, `{totalTax}`, `{revBuildingTax}`, `{revLightTax}`, `{revHealthTax}`, `{revWaterTax}`, `{revTotalTax}`, `{remarks}`

### 2. `2_Business_Certificate.docx` (व्यवसाय दाखला)
- **Layout:** Portrait A4 Sarpanch Letterhead.
- **Tags:**
  - `{village}`, `{taluka}`, `{district}`, `{estDate}`, `{panchayatEmail}`, `{sarpanchName}`, `{upSarpanchName}`, `{panchayatWebsite}`, `{panchayatPhone}`, `{outwardNo}`, `{year}`, `{issueDate}`, `{applicantName}`, `{businessName}`, `{businessType}`
- **Image Tag:** `{officerSign}`

### 3. `3_Death_Certificate.docx` (मृत्यू प्रमाणपत्र / Form-6)
- **Layout:** Portrait A4 Bilingual (Marathi + English) Maharashtra Health Department format.
- **Tags:**
  - `{certificateNo}`, `{dispatchNo}`, `{village}`, `{taluka}`, `{district}`, `{applicantName}`, `{deceasedAadhaar}`, `{gender}`, `{genderMarathi}`, `{dateOfDeath}`, `{placeOfDeath}`, `{motherName}`, `{motherAadhaar}`, `{fatherOrSpouseName}`, `{fatherAadhaar}`, `{addressAtDeath}`, `{permanentAddress}`, `{registrationNo}`, `{registrationDate}`, `{remarks}`, `{issueDate}`
- **Image Tag:** `{officerSign}`

### 4. `4_Birth_Certificate.docx` (जन्म प्रमाणपत्र / नमुना-5 / Form-5)
- **Layout:** Portrait A4 Bilingual (Marathi + English) Maharashtra Health Department format.
- **Tags:**
  - `{certificateNo}`, `{dispatchNo}`, `{village}`, `{taluka}`, `{district}`, `{applicantName}`, `{childAadhaar}`, `{gender}`, `{genderMarathi}`, `{dateOfBirth}`, `{placeOfBirth}`, `{motherName}`, `{motherAadhaar}`, `{fatherName}`, `{fatherAadhaar}`, `{addressAtBirth}`, `{permanentAddress}`, `{registrationNo}`, `{registrationDate}`, `{remarks}`, `{issueDate}`
- **Image Tag:** `{officerSign}`

### 5. `5_Population_Certificate.docx` (लोकसंख्या दाखला)
- **Layout:** Portrait A4 Gram Vikas Adhikari Letterhead.
- **Tags:**
  - `{village}`, `{taluka}`, `{district}`, `{estDate}`, `{panchayatPhone}`, `{sarpanchName}`, `{upSarpanchName}`, `{gramVikasAdhikariName}`, `{panchayatEmail}`, `{panchayatWebsite}`, `{outwardNo}`, `{year}`, `{issueDate}`, `{populationCount}`, `{applicantName}`
- **Image Tag:** `{officerSign}`

### 6. `6_Residence_Certificate.docx` (रहिवाशी दाखला)
- **Layout:** Portrait A4 Sarpanch Letterhead.
- **Tags:**
  - `{village}`, `{taluka}`, `{district}`, `{estDate}`, `{panchayatEmail}`, `{sarpanchName}`, `{upSarpanchName}`, `{panchayatWebsite}`, `{panchayatPhone}`, `{outwardNo}`, `{year}`, `{issueDate}`, `{applicantName}`, `{aadhaarNo}`
- **Image Tags:** `{applicantPhoto}`, `{officerSign}`

### 7. `7_Marriage_Certificate.docx` (विवाह नोंदणी प्रमाणपत्र / नमुना "ई" / Form-E)
- **Layout:** Portrait A4 Bilingual Maharashtra Gazette Marriage Registration format.
- **Tags:**
  - `{dispatchNo}`, `{certificateNo}`, `{husbandName}`, `{husbandAadhaar}`, `{husbandAddress}`, `{wifeName}`, `{wifeAadhaar}`, `{wifeAddress}`, `{marriageDate}`, `{marriagePlace}`, `{volumeNo}`, `{serialNo}`, `{registrationDate}`, `{village}`, `{taluka}`, `{district}`, `{issueDate}`
- **Image Tags:** `{groomPhoto}`, `{bridePhoto}`, `{officerSign}`
- **Repeatable Loop (`{#witnesses} ... {/witnesses}`):**
  - `{witnessSr}`, `{witnessName}`, `{witnessAddress}`
