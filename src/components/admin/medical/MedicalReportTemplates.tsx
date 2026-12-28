"use client";

import React from "react";
import {
  MedicalClinicConfig,
  MedicalFormKey,
  MedicalFormsData,
  MedicalPatientData,
  formatAgeAndDobDisplay,
  formatAgeSexDisplay,
  resolveLabTemplateStyle,
} from "@/lib/medicalCertificateDefaults";
import { RenderNovaPulseForm } from "@/components/admin/medical/NovaPulseTemplates";
import { RenderVerdantBiomedicalForm } from "@/components/admin/medical/VerdantBiomedicalTemplates";

interface SharedFormProps {
  clinic: MedicalClinicConfig;
  patient: MedicalPatientData;
  formsData: MedicalFormsData;
}

const A4_PAGE_STYLE: React.CSSProperties = {
  width: "210mm",
  minHeight: "296mm",
  padding: "6mm 14mm 10mm 14mm",
  backgroundColor: "#ffffff",
  color: "#000000",
  fontFamily: "'Times New Roman', Times, serif",
  letterSpacing: "normal",
  textRendering: "auto",
  boxSizing: "border-box",
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-start",
};

function ClinicHeader({ clinic }: { clinic: MedicalClinicConfig }) {
  const showCustomLogo = clinic.logoMode === "custom" && Boolean(clinic.logoUrl?.trim());

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "14px",
        marginBottom: "10px",
      }}
    >
      {showCustomLogo ? (
        <div
          style={{
            width: "62px",
            height: "62px",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={clinic.logoUrl}
            alt={clinic.clinicName || "Clinic Logo"}
            crossOrigin={clinic.logoUrl.startsWith("http") ? "anonymous" : undefined}
            style={{
              maxWidth: "62px",
              maxHeight: "62px",
              width: "auto",
              height: "auto",
              objectFit: "contain",
            }}
          />
        </div>
      ) : (
        <svg
          viewBox="0 0 80 80"
          width="60"
          height="60"
          aria-label="Diagnostic Centre Medical Cross Emblem"
          style={{ flexShrink: 0, display: "block" }}
        >
          {/* Outer Navy Ring */}
          <circle cx="40" cy="40" r="35" fill="#ffffff" stroke="#182b49" strokeWidth="3.2" />
          {/* Inner Navy Ring */}
          <circle cx="40" cy="40" r="29" fill="#ffffff" stroke="#182b49" strokeWidth="2.2" />
          {/* Medical Cross */}
          <rect x="34" y="20" width="12" height="40" fill="#182b49" />
          <rect x="20" y="34" width="40" height="12" fill="#182b49" />
          {/* Subtle ECG Heartbeat Line across lower band */}
          <polyline
            points="12,50 26,50 30,42 35,57 41,37 46,53 50,48 54,50 68,50"
            fill="none"
            stroke="#5b8fb9"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div style={{ textAlign: "center", minWidth: 0 }}>
        <div
          style={{
            fontFamily: "'Times New Roman', Times, serif",
            fontSize:
              (clinic.clinicName || "").length > 40
                ? "17px"
                : (clinic.clinicName || "").length > 28
                  ? "19.5px"
                  : "22px",
            fontWeight: 700,
            color: "#000000",
            letterSpacing: "0.5px",
            lineHeight: 1.25,
            textTransform: "uppercase",
            whiteSpace: (clinic.clinicName || "").length <= 40 ? "nowrap" : "normal",
            padding: "0 6px",
            marginBottom: "4px",
          }}
        >
          {clinic.clinicName || "DIGI DIAGNOSTICS CENTRE"}
        </div>
        {clinic.clinicAddressLine1 && (
          <div style={{ fontSize: "13px", lineHeight: 1.4, color: "#1f2937" }}>
            {clinic.clinicAddressLine1}
          </div>
        )}
        {clinic.clinicAddressLine2 && (
          <div style={{ fontSize: "13px", lineHeight: 1.4, color: "#1f2937" }}>
            {clinic.clinicAddressLine2}
          </div>
        )}
      </div>
    </div>
  );
}

function ReportTitleBox({ title }: { title: string }) {
  return (
    <div
      style={{
        borderTop: "2.5px solid #475569",
        borderBottom: "1.5px solid #9ca3af",
        borderLeft: "1.5px solid #9ca3af",
        borderRight: "1.5px solid #9ca3af",
        textAlign: "center",
        padding: "8px 12px",
        fontSize: "17px",
        fontWeight: 700,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        marginBottom: "18px",
        backgroundColor: "#ffffff",
      }}
    >
      {title}
    </div>
  );
}

function LabPatientHeader({ patient }: { patient: MedicalPatientData }) {
  const leftRows: Array<[string, string]> = [
    ["Reg. Date", patient.regDate || "—"],
    ["Name", patient.patientName || "—"],
    ["Reg. No", patient.regNo || "—"],
    ["Ref By", patient.refBy || "SELF"],
    ["Sample Type", patient.sampleType || "Serum"],
  ];

  const rightRows: Array<[string, string]> = [
    ["Sample Collection Date", patient.sampleCollectionDate || "—"],
    ["Print Date", patient.printDate || "—"],
    ["Age / Sex", formatAgeSexDisplay(patient)],
    ["Reg. Centre", patient.regCentre || "—"],
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.12fr 1fr",
        gap: "18px",
        padding: "0 18px",
        marginBottom: "28px",
        fontSize: "14px",
        lineHeight: 1.58,
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          {leftRows.map(([label, val]) => (
            <tr key={label}>
              <td style={{ width: "96px", fontWeight: 400, whiteSpace: "nowrap", verticalAlign: "top", padding: "1.5px 4px 1.5px 0" }}>
                {label}
              </td>
              <td style={{ width: "12px", whiteSpace: "nowrap", verticalAlign: "top", padding: "1.5px 4px" }}>:</td>
              <td style={{ fontWeight: 400, verticalAlign: "top", padding: "1.5px 0" }}>
                {val}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          {rightRows.map(([label, val]) => (
            <tr key={label}>
              <td style={{ width: "152px", fontWeight: 400, whiteSpace: "nowrap", verticalAlign: "top", padding: "1.5px 4px 1.5px 0" }}>
                {label}
              </td>
              <td style={{ width: "12px", whiteSpace: "nowrap", verticalAlign: "top", padding: "1.5px 4px" }}>:</td>
              <td style={{ verticalAlign: "top", padding: "1.5px 0" }}>{val}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EndOfReportBlock() {
  return (
    <div style={{ margin: "20px 0 10px 0" }}>
      <hr
        style={{
          border: "none",
          borderTop: "1px solid #1f2937",
          width: "66%",
          margin: "0 auto 8px auto",
        }}
      />
      <div
        style={{
          textAlign: "center",
          fontSize: "13.5px",
          fontWeight: 400,
          letterSpacing: "0.3px",
          color: "#111111",
        }}
      >
        ~~~ End of report ~~~
      </div>
    </div>
  );
}

function StampStarPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(" ");
}

const STAMP_STAR_INDICES = Array.from({ length: 16 }, (_, idx) => idx);

function ReportFooter({
  clinic,
  showEndOfReport = true,
}: {
  clinic: MedicalClinicConfig;
  showEndOfReport?: boolean;
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const arcId = `stamp-arc-${uid}`;

  const stampLines = (clinic.stampCircleTitle || "DIGI\nDIAGNOSTICS\nCENTRE")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const subtitleText = (clinic.stampCircleSubtitle || "AUTHORIZE LAB USE ONLY").toUpperCase();

  return (
    <div style={{ marginTop: "22px", textAlign: "left" }}>
      {showEndOfReport && <EndOfReportBlock />}

      {/* Left-aligned Stamp + Overlapping Signature + Doctor Info (Same Across All 6 Forms) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          paddingLeft: "4px",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "124px",
            height: "124px",
            marginTop: "6px",
          }}
        >
          {/* Circular Blue Stamp OR Uploaded Custom Stamp Image */}
          {clinic.stampImageUrl?.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clinic.stampImageUrl}
              alt="Laboratory Stamp"
              crossOrigin={clinic.stampImageUrl.startsWith("http") ? "anonymous" : undefined}
              style={{
                width: "120px",
                height: "120px",
                objectFit: "contain",
              }}
            />
          ) : (
            <svg
              viewBox="0 0 180 180"
              width="120"
              height="120"
              aria-label="Laboratory Official Stamp"
              style={{
                display: "block",
                transform: "rotate(-7deg)",
              }}
            >
              <defs>
                <path
                  id={arcId}
                  d="M 41,94 A 49,49 0 1,1 139,94"
                  fill="none"
                />
              </defs>

              {/* Double Outer Rings */}
              <circle cx="90" cy="90" r="82" fill="none" stroke="#1127b8" strokeWidth="3" />
              <circle cx="90" cy="90" r="76" fill="none" stroke="#1127b8" strokeWidth="1.3" />

              {/* Ring of 16 Perimeter Stars */}
              {STAMP_STAR_INDICES.map((i) => {
                const angle = (i * 2 * Math.PI) / 16;
                const sx = 90 + 66 * Math.cos(angle);
                const sy = 90 + 66 * Math.sin(angle);
                return (
                  <polygon
                    key={i}
                    points={StampStarPoints(sx, sy, 4.2, 1.8)}
                    fill="#1127b8"
                  />
                );
              })}

              {/* Inner Rings */}
              <circle cx="90" cy="90" r="56" fill="none" stroke="#1127b8" strokeWidth="1.4" />
              <circle cx="90" cy="90" r="41" fill="none" stroke="#1127b8" strokeWidth="1.2" />

              {/* Curved Top Text ("AUTHORIZE LAB USE ONLY") */}
              {subtitleText && (
                <text
                  fill="#1127b8"
                  fontFamily="Arial, Helvetica, sans-serif"
                  fontSize="10.2"
                  fontWeight="700"
                  letterSpacing="0.8"
                >
                  <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
                    {subtitleText}
                  </textPath>
                </text>
              )}

              {/* Center Multi-line Stamp Title */}
              <text
                x="90"
                y={stampLines.length === 3 ? 78 : stampLines.length === 2 ? 85 : 94}
                textAnchor="middle"
                fill="#1127b8"
                fontFamily="Arial, Helvetica, sans-serif"
                fontWeight="900"
                fontSize={stampLines.some((l) => l.length > 10) ? "11.5" : "13.5"}
              >
                {stampLines.map((line, idx) => (
                  <tspan key={idx} x="90" dy={idx === 0 ? "0" : "15.5"}>
                    {line}
                  </tspan>
                ))}
              </text>
            </svg>
          )}

          {/* Overlapping Handwritten Signature Over Stamp (Uploaded OR Default Blue Pen SVG) */}
          {clinic.signatureImageUrl?.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clinic.signatureImageUrl}
              alt="Doctor Signature"
              crossOrigin={clinic.signatureImageUrl.startsWith("http") ? "anonymous" : undefined}
              style={{
                position: "absolute",
                top: "-10px",
                left: "-12px",
                width: "152px",
                height: "68px",
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          ) : (
            <svg
              viewBox="0 0 220 100"
              width="155"
              height="70"
              aria-label="Doctor Handwritten Signature"
              style={{
                position: "absolute",
                top: "-10px",
                left: "-14px",
                pointerEvents: "none",
              }}
            >
              {/* Cursive 'S' + flowing doctor signature flourish in blue ink */}
              <path
                d="M 18,62 C 30,45 48,14 40,8 C 32,3 22,22 25,44 C 27,59 38,67 45,54 C 49,47 45,42 40,46 C 34,51 22,72 16,66 C 12,62 24,49 38,44 C 48,40 53,35 58,41 C 61,44 58,50 64,46 C 69,43 72,37 77,42 C 81,46 86,34 91,31 C 95,29 94,39 101,37 C 107,35 113,26 121,25 C 128,24 121,42 117,45 C 124,39 135,28 142,33 C 146,36 142,45 148,43 C 154,41 163,29 170,28 C 175,27 168,54 157,74 C 152,82 146,79 152,69 C 160,57 180,45 198,42"
                fill="none"
                stroke="#1d369c"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Signature underline stroke crossing across upper stamp */}
              <path
                d="M 28,69 C 72,62 128,51 196,42"
                fill="none"
                stroke="#1d369c"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              {/* Pen dot flourish */}
              <circle cx="177" cy="24" r="1.8" fill="#1d369c" />
              <circle cx="206" cy="43" r="1.7" fill="#1d369c" />
            </svg>
          )}
        </div>

        {/* Doctor Name & Qualification */}
        <div style={{ marginTop: "6px", fontSize: "14px", lineHeight: 1.38, color: "#000000" }}>
          <div>{clinic.doctorName || "Dr. Shivas Reddy"}</div>
          <div>{clinic.doctorQualification || "MD, Pathology"}</div>
        </div>

        {/* Bottom Caption */}
        <div
          style={{
            marginTop: "10px",
            fontFamily: "Arial, Helvetica, sans-serif",
            fontSize: "9px",
            fontWeight: 700,
            fontStyle: "italic",
            letterSpacing: "0.3px",
            textTransform: "uppercase",
            color: "#000000",
          }}
        >
          {clinic.footerCaption || "AUTHORIZED SIGNATURE AND LABORATORY STAMP"}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FORM 1: MEDICAL CERTIFICATE
   ============================================================ */
export function MedicalCertificateForm({ clinic, patient, formsData }: SharedFormProps) {
  const mc = formsData.medicalCertificate;
  const rows: Array<[number, string, string]> = [
    [1, "NAME OF THE PERSON EXAMINED", patient.patientName || "—"],
    [2, "FATHERS NAME", patient.fatherName || "—"],
    [3, "RESIDENTIAL ADDRESS", patient.residentialAddress || "—"],
    [4, "AGE AND DATE OF BIRTH", formatAgeAndDobDisplay(patient)],
    [5, "UHID", patient.uhid || "—"],
    [6, "VACCINATION ADMINISTERED", mc.vaccinationAdministered || "NIL"],
    [7, "BP, PULSE RATE AND SPO2", mc.vitals || "—"],
  ];

  return (
    <div style={A4_PAGE_STYLE} className="medical-a4-page">
      <div>
        <ClinicHeader clinic={clinic} />
        <ReportTitleBox title={mc.reportTitle || "MEDICAL CERTIFICATE"} />

        <div
          style={{
            textAlign: "center",
            fontSize: "14.5px",
            margin: "10px 0 14px 0",
            color: "#000000",
          }}
        >
          This is to certify that I have carefully examined the person whose particulars are mentioned below.
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "14px",
            fontSize: "13.5px",
            border: "1.5px solid #000000",
          }}
        >
          <tbody>
            {rows.map(([num, label, value]) => (
              <tr key={num}>
                <td
                  style={{
                    width: "36px",
                    border: "1.2px solid #000000",
                    padding: "8.5px 6px",
                    textAlign: "center",
                    verticalAlign: "middle",
                  }}
                >
                  {num}
                </td>
                <td
                  style={{
                    width: "39%",
                    border: "1.2px solid #000000",
                    padding: "8.5px 10px",
                    fontWeight: 400,
                    textTransform: "uppercase",
                    verticalAlign: "middle",
                  }}
                >
                  {label}
                </td>
                <td
                  style={{
                    border: "1.2px solid #000000",
                    padding: "8.5px 10px",
                    fontWeight: 400,
                    whiteSpace: "pre-line",
                    lineHeight: 1.42,
                    verticalAlign: "middle",
                  }}
                >
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <EndOfReportBlock />

        <div style={{ fontSize: "13.5px", lineHeight: 1.56, color: "#000000", marginTop: "8px" }}>
          <p style={{ margin: "0 0 9px 0" }}>
            On the basis of examination, it is certified that the person examined in mentioned in column I above.
          </p>
          {(mc.clauses || [])
            .map((c) => c.trim())
            .filter(Boolean)
            .map((clause, idx) => {
              const formattedClause = /^\d+\./.test(clause)
                ? clause
                : `${idx + 1}. ${clause}`;
              return (
                <p key={idx} style={{ margin: "0 0 7px 0", textAlign: "left" }}>
                  {formattedClause}
                </p>
              );
            })}
        </div>
      </div>

      <ReportFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   FORM 2: HBSAG (HEPATITIS B)
   ============================================================ */
export function HepatitisBForm({ clinic, patient, formsData }: SharedFormProps) {
  const f = formsData.hepatitisB;
  return (
    <div style={A4_PAGE_STYLE} className="medical-a4-page">
      <div>
        <ClinicHeader clinic={clinic} />
        <ReportTitleBox title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <LabPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "15.5px",
            fontWeight: 700,
            textTransform: "uppercase",
            margin: "0 0 14px 0",
          }}
        >
          {f.departmentTitle || "SEROLOGY & IMMUNOLOGY"}
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
            marginBottom: "22px",
            border: "1.5px solid #000000",
          }}
        >
          <thead>
            <tr style={{ borderBottom: "1.5px solid #000000" }}>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "39%" }}>TEST</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "22%" }}>VALUE</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "18%" }}>UNIT</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "21%" }}>REFERENCE</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: "8px 8px", fontWeight: 700 }}>{f.testName}</td>
              <td style={{ padding: "8px 8px", fontWeight: 400 }}>{f.value}</td>
              <td style={{ padding: "8px 8px" }}>{f.unit}</td>
              <td style={{ padding: "8px 8px" }}>{f.reference}</td>
            </tr>
          </tbody>
        </table>

        <table
          style={{
            width: "92%",
            margin: "0 auto 22px auto",
            borderCollapse: "collapse",
            fontSize: "13.5px",
            border: "1.5px dotted #000000",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  width: "34%",
                  border: "1.5px dotted #000000",
                  padding: "5px 8px",
                  textAlign: "left",
                  fontWeight: 700,
                }}
              >
                Comment
              </th>
              <th
                style={{
                  border: "1.5px dotted #000000",
                  padding: "5px 8px",
                  textAlign: "left",
                  fontWeight: 700,
                }}
              >
                Interpretation
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Non- Reactive
              </td>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Hepatitis B surface antigen absent
              </td>
            </tr>
            <tr>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Reactive
              </td>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Hepatitis B surface antigen present
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ fontSize: "13.5px", lineHeight: 1.52, color: "#111111" }}>
          <p style={{ margin: "0 0 12px 0" }}>
            Presence of Hepatitis B antigen indicates reactive result which monitors HBAg levels during the disease but cannot predict the stages of disease. Rapid card tests are screening tests, false positive and false negative results may occur due to various factors which may influence test results.
          </p>
          <div style={{ fontWeight: 700, marginBottom: "4px" }}>Test Utility:</div>
          <p style={{ margin: 0 }}>
            HbsAg is the first serologic marker appearing in the serum 6-16 weeks following hepatitis B viral infection. In a typical HBV infection, HBsAg will be detected 2-4 weeks before the liver enzyme levels (ALT) become abnormal and 3-5 weeks before the patient develops jaundice. In acute cases, HbsAg usually disappears 1-2 months after the onset of symptoms. Persistence of HBsAg for more than 6 months indicates the development of either a chronic carrier state or chronic liver disease. The presence of HBsAg is frequently associated with infectivity. HbsAg when accompanied by Hepatitis Be antigen and/or hepatitis B viral DNA almost always indicates infectivity
          </p>
        </div>

        <EndOfReportBlock />
      </div>

      <ReportFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   FORM 3: HEPATITIS C VIRUS, HCV
   ============================================================ */
export function HepatitisCForm({ clinic, patient, formsData }: SharedFormProps) {
  const f = formsData.hepatitisC;
  return (
    <div style={A4_PAGE_STYLE} className="medical-a4-page">
      <div>
        <ClinicHeader clinic={clinic} />
        <ReportTitleBox title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <LabPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "15.5px",
            fontWeight: 700,
            textTransform: "uppercase",
            margin: "0 0 14px 0",
          }}
        >
          {f.departmentTitle || "SEROLOGY & IMMUNOLOGY"}
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
            marginBottom: "22px",
            border: "1.5px solid #000000",
          }}
        >
          <thead>
            <tr style={{ borderBottom: "1.5px solid #000000" }}>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "39%" }}>TEST</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "22%" }}>VALUE</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "18%" }}>UNIT</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "21%" }}>REFERENCE</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: "8px 8px", fontWeight: 700 }}>{f.testName}</td>
              <td style={{ padding: "8px 8px", fontWeight: 400 }}>{f.value}</td>
              <td style={{ padding: "8px 8px" }}>{f.unit}</td>
              <td style={{ padding: "8px 8px" }}>{f.reference}</td>
            </tr>
          </tbody>
        </table>

        <table
          style={{
            width: "92%",
            margin: "0 auto 22px auto",
            borderCollapse: "collapse",
            fontSize: "13.5px",
            border: "1.5px dotted #000000",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  width: "34%",
                  border: "1.5px dotted #000000",
                  padding: "5px 8px",
                  textAlign: "left",
                  fontWeight: 700,
                }}
              >
                Comment
              </th>
              <th
                style={{
                  border: "1.5px dotted #000000",
                  padding: "5px 8px",
                  textAlign: "left",
                  fontWeight: 700,
                }}
              >
                Interpretation
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Non- Reactive
              </td>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Absence of antibodies to the Hepatitis C virus
              </td>
            </tr>
            <tr>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Reactive
              </td>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Presence of antibodies to Hepatitis C virus
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ fontSize: "13.5px", lineHeight: 1.5, color: "#111111" }}>
          <p style={{ margin: "0 0 12px 0" }}>
            Presence of Hepatitis B antigen indicates reactive result which monitors HBAg levels during the disease but cannot predict the stages of disease. Rapid card tests are screening tests, false positive and false negative results may occur due to various factors which may influence test results.
          </p>
          <p style={{ margin: "0 0 4px 0" }}>
            1. Reactive test result indicates the presence of Hepatitis C virus infection. Active infection to be confirmed by HCV RNA PCR test. It cannot differentiate between the stages of Hepatitis C viral infection nor used to monitor the efficacy of treatment.
          </p>
          <p style={{ margin: "0 0 2px 0" }}>
            2. Non-Reactive test result indicates Hepatitis C virus infection is unlikely.
          </p>
          <p style={{ margin: "0 0 2px 0" }}>
            3. False positive results may be observed in patients receiving mouse monoclonal antibodies, on heparin therapy, on biotin supplements for diagnosis or therapy or presence of heterophilic antibodies in serum.
          </p>
          <p style={{ margin: 0 }}>
            4. False negative reaction may be due to processing of sample collected early in the course of disease, Prozone phenomenon, Immunosuppression &amp; Immuno-incompetence
          </p>
        </div>

        <EndOfReportBlock />
      </div>

      <ReportFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   FORM 4: HIV 1 & 2 (HIV / AIDS)
   ============================================================ */
export function HivAidsForm({ clinic, patient, formsData }: SharedFormProps) {
  const f = formsData.hivAids;
  return (
    <div style={A4_PAGE_STYLE} className="medical-a4-page">
      <div>
        <ClinicHeader clinic={clinic} />
        <ReportTitleBox title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <LabPatientHeader patient={patient} />

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
            marginTop: "16px",
            marginBottom: "26px",
            border: "1.5px solid #000000",
          }}
        >
          <thead>
            <tr style={{ borderBottom: "1.5px solid #000000" }}>
              <th style={{ textAlign: "left", padding: "8px 9px", fontWeight: 700, width: "39%" }}>TEST</th>
              <th style={{ textAlign: "left", padding: "8px 9px", fontWeight: 700, width: "22%" }}>VALUE</th>
              <th style={{ textAlign: "left", padding: "8px 9px", fontWeight: 700, width: "18%" }}>UNIT</th>
              <th style={{ textAlign: "left", padding: "8px 9px", fontWeight: 700, width: "21%" }}>REFERENCE</th>
            </tr>
          </thead>
          <tbody>
            {(f.rows || []).map((row, idx) => (
              <tr key={idx}>
                <td style={{ padding: "6px 9px", fontWeight: idx === 0 ? 700 : 400 }}>
                  {row.test}
                </td>
                <td style={{ padding: "6px 9px", fontWeight: 400 }}>
                  {row.value}
                </td>
                <td style={{ padding: "6px 9px" }}>{row.unit}</td>
                <td style={{ padding: "6px 9px" }}>{row.reference}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ fontSize: "14px", lineHeight: 1.58, color: "#111111" }}>
          <p style={{ margin: "0 0 6px 0" }}>
            1. A negative result implies that no Anti HIV – 1 &amp; HIV – 2 antibodies have been detected in the sample by this method. This means that either the patient has not been exposed to HIV-1 or HIV-2 infection or the sample has been tested during the &ldquo;WINDOW PHASE&rdquo; (before the development of detectable levels of antibodies).
          </p>
          <p style={{ margin: 0 }}>
            2. A positive result suggests the possibilities of HIV-I and/or HIV-II infection. However, these results must be verified by a confirmatory test (IFA / WESTERN BLOT I-II) before pronouncing the patient positive for HIV-1 and/or HIV-2 infection.
          </p>
        </div>

        <EndOfReportBlock />
      </div>

      <ReportFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   FORM 5: VDRL (RPR) FOR SYPHILIS
   ============================================================ */
export function SyphilisForm({ clinic, patient, formsData }: SharedFormProps) {
  const f = formsData.syphilis;
  return (
    <div style={A4_PAGE_STYLE} className="medical-a4-page">
      <div>
        <ClinicHeader clinic={clinic} />
        <ReportTitleBox title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <LabPatientHeader patient={patient} />

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
            marginTop: "14px",
            marginBottom: "22px",
            border: "1.5px solid #000000",
          }}
        >
          <thead>
            <tr style={{ borderBottom: "1.5px solid #000000" }}>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "39%" }}>TEST</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "22%" }}>VALUE</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "18%" }}>UNIT</th>
              <th style={{ textAlign: "left", padding: "7px 8px", fontWeight: 700, width: "21%" }}>REFERENCE</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: "8px 8px", fontWeight: 700 }}>{f.testName}</td>
              <td style={{ padding: "8px 8px", fontWeight: 400 }}>{f.value}</td>
              <td style={{ padding: "8px 8px" }}>{f.unit}</td>
              <td style={{ padding: "8px 8px" }}>{f.reference}</td>
            </tr>
          </tbody>
        </table>

        <table
          style={{
            width: "92%",
            margin: "0 auto 22px auto",
            borderCollapse: "collapse",
            fontSize: "13.5px",
            border: "1.5px dotted #000000",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  width: "18%",
                  border: "1.5px dotted #000000",
                  padding: "5px 8px",
                  textAlign: "left",
                  fontWeight: 700,
                }}
              >
                Result
              </th>
              <th
                style={{
                  border: "1.5px dotted #000000",
                  padding: "5px 8px",
                  textAlign: "center",
                  fontWeight: 700,
                }}
              >
                Remarks
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Reactive
              </td>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Indicates the presence of IgM &amp; IgG antibodies against non-treponemal antigens
              </td>
            </tr>
            <tr>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Non-Reactive
              </td>
              <td style={{ border: "1.5px dotted #000000", padding: "5px 8px" }}>
                Indicates absence of IgM &amp; IgG antibodies against non-treponemal antigens
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ fontSize: "13.5px", lineHeight: 1.48, color: "#111111" }}>
          <div style={{ marginBottom: "4px", fontWeight: 700 }}>Note:</div>
          <p style={{ margin: "0 0 2px 0" }}>
            1. Titers of &ge;1: 8 and rising titres are significant.
          </p>
          <p style={{ margin: "0 0 2px 0" }}>
            2. Positive result indicates ongoing or recent infection and the diagnosis should be confirmed by specific Treponemal tests such as TPHA &amp; FTA- AbS.
          </p>
          <p style={{ margin: "0 0 2px 0" }}>
            3. The reactivity will vary with the Primary (60-86%), Secondary (99%) and Tertiary (98%) stage of Syphilis.
          </p>
          <p style={{ margin: "0 0 2px 0" }}>
            4. False positive results may be observed in patients of Malaria, Hepatitis, Mumps, Leprosy, Infectious Mononucleosis, Rheumatoid Arthritis and Collagen disease.
          </p>
          <p style={{ margin: "0 0 12px 0" }}>
            5. False negative reaction may be due to processing of sample collected early in the course of disease, immunosuppression and due to prozone effect.
          </p>
          <div style={{ fontWeight: 700, marginBottom: "2px" }}>Uses: -</div>
          <p style={{ margin: 0 }}>
            To screen for presence and monitor the progression of Syphilis infection. - To assess the response to therapy (decreasing titres) in patients being treated for Syphilis.
          </p>
        </div>

        <EndOfReportBlock />
      </div>

      <ReportFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   FORM 6: QUANTIFERON TB GOLD (TUBERCULOSIS)
   ============================================================ */
export function TuberculosisForm({ clinic, patient, formsData }: SharedFormProps) {
  const f = formsData.tuberculosis;
  return (
    <div style={A4_PAGE_STYLE} className="medical-a4-page">
      <div>
        <ClinicHeader clinic={clinic} />
        <ReportTitleBox title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <LabPatientHeader patient={patient} />

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14.5px",
            marginTop: "16px",
            marginBottom: "28px",
            border: "1.5px solid #000000",
          }}
        >
          <thead>
            <tr style={{ borderBottom: "1.5px solid #000000" }}>
              <th style={{ textAlign: "left", padding: "9px 10px", fontWeight: 700, width: "42%" }}>TEST</th>
              <th style={{ textAlign: "center", padding: "9px 10px", fontWeight: 700, width: "36%" }}>Value Observed</th>
              <th style={{ textAlign: "right", padding: "9px 10px", fontWeight: 700, width: "22%" }}>UNIT</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                colSpan={3}
                style={{
                  padding: "12px 10px",
                  fontWeight: 700,
                  textDecoration: "underline",
                }}
              >
                {f.subHeading || "Quantiferon TB Gold(QFT)"}
              </td>
            </tr>
            {(f.rows || []).map((row, idx) => {
              const isResults = row.test.toLowerCase().includes("result");
              return (
                <tr key={idx}>
                  <td style={{ padding: "12px 10px", fontWeight: 400 }}>{row.test}</td>
                  <td
                    style={{
                      padding: "12px 10px",
                      textAlign: "center",
                      fontWeight: isResults ? 700 : 400,
                    }}
                  >
                    {row.value}
                  </td>
                  <td style={{ padding: "12px 10px", textAlign: "right" }}>{row.unit}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <EndOfReportBlock />
      </div>

      <ReportFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

export function RenderSelectedMedicalForm({
  formKey,
  clinic,
  patient,
  formsData,
}: {
  formKey: Exclude<MedicalFormKey, "all">;
  clinic: MedicalClinicConfig;
  patient: MedicalPatientData;
  formsData: MedicalFormsData;
}) {
  const style = resolveLabTemplateStyle(clinic);
  if (style === "nova_vijaya") {
    return (
      <RenderNovaPulseForm
        formKey={formKey}
        clinic={clinic}
        patient={patient}
        formsData={formsData}
      />
    );
  }
  if (style === "verdant_drlogy") {
    return (
      <RenderVerdantBiomedicalForm
        formKey={formKey}
        clinic={clinic}
        patient={patient}
        formsData={formsData}
      />
    );
  }

  switch (formKey) {
    case "medical_certificate":
      return <MedicalCertificateForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "hepatitis_b":
      return <HepatitisBForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "hepatitis_c":
      return <HepatitisCForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "hiv_aids":
      return <HivAidsForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "syphilis":
      return <SyphilisForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "tuberculosis":
      return <TuberculosisForm clinic={clinic} patient={patient} formsData={formsData} />;
  }
}
