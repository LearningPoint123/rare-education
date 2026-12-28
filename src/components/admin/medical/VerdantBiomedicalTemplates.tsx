"use client";

import React from "react";
import {
  MedicalClinicConfig,
  MedicalFormKey,
  MedicalFormsData,
  MedicalPatientData,
  formatAgeAndDobDisplay,
  formatAgeSexDisplay,
} from "@/lib/medicalCertificateDefaults";

interface VerdantFormProps {
  clinic: MedicalClinicConfig;
  patient: MedicalPatientData;
  formsData: MedicalFormsData;
}

const VERDANT_A4_STYLE: React.CSSProperties = {
  width: "210mm",
  minHeight: "296mm",
  padding: "9mm 13mm 8mm 13mm",
  backgroundColor: "#ffffff",
  color: "#111827",
  fontFamily: "Arial, Helvetica, sans-serif",
  letterSpacing: "normal",
  textRendering: "auto",
  boxSizing: "border-box",
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};

function StampStarPoints(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(
      `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
    );
  }
  return pts.join(" ");
}

const STAMP_STAR_INDICES = Array.from({ length: 16 }, (_, idx) => idx);

function VerdantClinicHeader({ clinic }: { clinic: MedicalClinicConfig }) {
  const showCustomLogo =
    clinic.logoMode === "custom" && Boolean(clinic.logoUrl?.trim());
  const fullName = (clinic.clinicName || "VERDANT BIOMEDICAL CENTRE").trim();
  const words = fullName.split(/\s+/);
  const firstWord = words[0] || "VERDANT";
  const restWords = words.slice(1).join(" ");

  return (
    <div style={{ marginBottom: "10px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
          paddingBottom: "8px",
        }}
      >
        {/* Left: Royal Blue Emblem + Two-Tone Clinic Name + Tagline & Address */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: 1 }}>
          <div style={{ flexShrink: 0 }}>
            {showCustomLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={clinic.logoUrl}
                alt={fullName}
                crossOrigin={clinic.logoUrl.startsWith("http") ? "anonymous" : undefined}
                style={{
                  width: "54px",
                  height: "54px",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            ) : (
              <svg
                viewBox="0 0 80 80"
                width="54"
                height="54"
                aria-label="Diagnostic Lab Emblem"
                style={{ display: "block" }}
              >
                <circle cx="40" cy="40" r="36" fill="#0b4ea2" />
                <rect x="33" y="18" width="14" height="44" rx="2" fill="#ffffff" />
                <rect x="18" y="33" width="44" height="14" rx="2" fill="#ffffff" />
                <circle cx="52" cy="52" r="7" fill="#0b4ea2" stroke="#ffffff" strokeWidth="2.5" />
              </svg>
            )}
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: fullName.length > 30 ? "19px" : "22px",
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: "0.3px",
                textTransform: "uppercase",
              }}
            >
              <span style={{ color: "#111827" }}>{firstWord}</span>
              {restWords ? (
                <span style={{ color: "#0b5ed7" }}> {restWords}</span>
              ) : null}
            </div>
            <div
              style={{
                fontSize: "11.5px",
                fontWeight: 700,
                color: "#1e293b",
                marginTop: "2px",
                letterSpacing: "0.2px",
              }}
            >
              Accurate &nbsp;|&nbsp; Caring &nbsp;|&nbsp; Instant
            </div>
            {(clinic.clinicAddressLine1 || clinic.clinicAddressLine2) && (
              <div
                style={{
                  fontSize: "9.5px",
                  color: "#475569",
                  marginTop: "3px",
                  textTransform: "uppercase",
                  lineHeight: 1.35,
                }}
              >
                {[clinic.clinicAddressLine1, clinic.clinicAddressLine2]
                  .filter(Boolean)
                  .join(", ")}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slanted Two-Tone Blue Banner Strip (Drlogy Reference Style) */}
      <div
        style={{
          height: "18px",
          width: "100%",
          display: "flex",
          alignItems: "center",
          background:
            "linear-gradient(90deg, rgb(184, 205, 232) 0%, rgb(110, 161, 216) 42%, rgb(255, 255, 255) 42%, rgb(255, 255, 255) 50%, rgb(11, 94, 215) 50%, rgb(11, 94, 215) 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            marginLeft: "43%",
            display: "flex",
            gap: "4px",
          }}
        >
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              style={{
                display: "inline-block",
                width: "5px",
                height: "22px",
                backgroundColor: "rgb(17, 24, 39)",
                transform: "skewX(0deg)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function VerdantPatientHeader({ patient }: { patient: MedicalPatientData }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.05fr 1fr 1.1fr",
        gap: "12px",
        paddingBottom: "10px",
        marginBottom: "12px",
        borderBottom: "1px solid #cbd5e1",
        fontSize: "12px",
        lineHeight: 1.5,
      }}
    >
      {/* Left: Name, Age/Sex, Reg. No */}
      <div style={{ paddingRight: "10px", borderRight: "1px solid #cbd5e1" }}>
        <div
          style={{
            fontSize: "15.5px",
            fontWeight: 700,
            color: "#111827",
            marginBottom: "3px",
          }}
        >
          {patient.patientName || "—"}
        </div>
        <div style={{ color: "#334155" }}>
          Age / Sex : <strong style={{ color: "#111827" }}>{formatAgeSexDisplay(patient)}</strong>
        </div>
        <div style={{ color: "#334155" }}>
          Reg. No : <strong style={{ color: "#111827" }}>{patient.regNo || "—"}</strong>
        </div>
      </div>

      {/* Middle: Reg. Centre, Ref By, Sample Type */}
      <div style={{ paddingRight: "10px", borderRight: "1px solid #cbd5e1" }}>
        <div style={{ fontWeight: 700, color: "#111827", marginBottom: "2px" }}>
          Reg. Centre:
        </div>
        <div style={{ color: "#334155", marginBottom: "4px" }}>
          {patient.regCentre || "—"}
        </div>
        <div style={{ color: "#334155" }}>
          Ref. By: <strong style={{ color: "#111827" }}>{patient.refBy || "SELF"}</strong>
        </div>
        <div style={{ color: "#334155" }}>
          Sample Type: <strong style={{ color: "#111827" }}>{patient.sampleType || "Serum"}</strong>
        </div>
      </div>

      {/* Right: Dates */}
      <div style={{ textAlign: "right", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontSize: "11.5px", color: "#334155", lineHeight: 1.6 }}>
          <div>
            Reg. Date: <strong style={{ color: "#111827" }}>{patient.regDate || "—"}</strong>
          </div>
          <div>
            Sample Collection:{" "}
            <strong style={{ color: "#111827" }}>
              {patient.sampleCollectionDate || "—"}
            </strong>
          </div>
          <div>
            Print Date: <strong style={{ color: "#111827" }}>{patient.printDate || "—"}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

function VerdantResultShell({
  heading,
  subBadge,
  clinicName,
  children,
}: {
  heading: string;
  subBadge: string;
  clinicName: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div
        style={{
          textAlign: "center",
          marginBottom: "12px",
        }}
      >
        <div
          style={{
            fontSize: "10.5px",
            fontWeight: 700,
            letterSpacing: "1.1px",
            textTransform: "uppercase",
            color: "#0b5ed7",
            marginBottom: "2px",
          }}
        >
          {subBadge}
        </div>
        <div
          style={{
            fontSize: "15.5px",
            fontWeight: 800,
            textTransform: "uppercase",
            color: "#111827",
            letterSpacing: "0.3px",
          }}
        >
          {heading}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          border: "1px solid #cbd5e1",
          borderRadius: "4px",
          overflow: "hidden",
          backgroundColor: "#ffffff",
          marginBottom: "14px",
        }}
      >
        {/* Subtle Center Watermark */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            opacity: 0.045,
            fontSize: "24px",
            fontWeight: 800,
            textTransform: "uppercase",
            color: "#0b4ea2",
            letterSpacing: "2px",
            textAlign: "center",
            padding: "16px",
          }}
        >
          {clinicName}
        </div>
        <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

function VerdantFooter({ clinic }: { clinic: MedicalClinicConfig }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const arcId = `verdant-stamp-arc-${uid}`;

  const stampLines = (clinic.stampCircleTitle || "VERDANT\nBIOMEDICAL\nCENTRE")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const subtitleText = (
    clinic.stampCircleSubtitle || "AUTHORIZED SIGNATORY"
  ).toUpperCase();

  return (
    <div style={{ marginTop: "14px" }}>
      {/* Divider Strip Above Signatures */}
      <div
        style={{
          borderTop: "1px solid #94a3b8",
          paddingTop: "6px",
          marginBottom: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "11px",
          color: "#334155",
        }}
      >
        <span>Thanks for Reference</span>
        <span style={{ fontWeight: 600, color: "#111827" }}>
          ~~~ End of report ~~~
        </span>
        <span>Verified Laboratory Copy</span>
      </div>

      {/* Left Stamp + Right Signature & Doctor */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: "20px",
          marginBottom: "10px",
        }}
      >
        <div style={{ paddingLeft: "4px" }}>
          {clinic.stampImageUrl?.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clinic.stampImageUrl}
              alt="Laboratory Stamp"
              crossOrigin={
                clinic.stampImageUrl.startsWith("http") ? "anonymous" : undefined
              }
              style={{
                width: "96px",
                height: "96px",
                objectFit: "contain",
                display: "block",
              }}
            />
          ) : (
            <svg
              viewBox="0 0 180 180"
              width="96"
              height="96"
              aria-label="Laboratory Official Stamp"
              style={{ display: "block", transform: "rotate(-6deg)" }}
            >
              <defs>
                <path id={arcId} d="M 41,94 A 49,49 0 1,1 139,94" fill="none" />
              </defs>
              <circle cx="90" cy="90" r="82" fill="none" stroke="#1e40af" strokeWidth="3" />
              <circle cx="90" cy="90" r="76" fill="none" stroke="#1e40af" strokeWidth="1.3" />
              {STAMP_STAR_INDICES.map((i) => {
                const angle = (i * 2 * Math.PI) / 16;
                const sx = 90 + 66 * Math.cos(angle);
                const sy = 90 + 66 * Math.sin(angle);
                return (
                  <polygon
                    key={i}
                    points={StampStarPoints(sx, sy, 4.2, 1.8)}
                    fill="#1e40af"
                  />
                );
              })}
              <circle cx="90" cy="90" r="56" fill="none" stroke="#1e40af" strokeWidth="1.4" />
              <circle cx="90" cy="90" r="41" fill="none" stroke="#1e40af" strokeWidth="1.2" />
              {subtitleText && (
                <text
                  fill="#1e40af"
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
              <text
                x="90"
                y={stampLines.length === 3 ? 78 : stampLines.length === 2 ? 85 : 94}
                textAnchor="middle"
                fill="#1e40af"
                fontFamily="Arial, Helvetica, sans-serif"
                fontWeight="900"
                fontSize={stampLines.some((l) => l.length > 10) ? "11" : "13"}
              >
                {stampLines.map((line, idx) => (
                  <tspan key={idx} x="90" dy={idx === 0 ? "0" : "15.5"}>
                    {line}
                  </tspan>
                ))}
              </text>
            </svg>
          )}
        </div>

        <div style={{ minWidth: "235px", textAlign: "left", paddingRight: "4px" }}>
          <div
            style={{
              height: "48px",
              display: "flex",
              alignItems: "flex-end",
              marginBottom: "4px",
            }}
          >
            {clinic.signatureImageUrl?.trim() ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={clinic.signatureImageUrl}
                alt="Doctor Signature"
                crossOrigin={
                  clinic.signatureImageUrl.startsWith("http")
                    ? "anonymous"
                    : undefined
                }
                style={{
                  maxWidth: "150px",
                  maxHeight: "46px",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            ) : (
              <svg viewBox="0 0 220 100" width="140" height="50" aria-label="Doctor Signature">
                <path
                  d="M 18,62 C 30,45 48,14 40,8 C 32,3 22,22 25,44 C 27,59 38,67 45,54 C 49,47 45,42 40,46 C 34,51 22,72 16,66 C 12,62 24,49 38,44 C 48,40 53,35 58,41 C 61,44 58,50 64,46 C 69,43 72,37 77,42 C 81,46 86,34 91,31 C 95,29 94,39 101,37 C 107,35 113,26 121,25 C 128,24 121,42 117,45 C 124,39 135,28 142,33 C 146,36 142,45 148,43 C 154,41 163,29 170,28 C 175,27 168,54 157,74 C 152,82 146,79 152,69 C 160,57 180,45 198,42"
                  fill="none"
                  stroke="#1f2937"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 28,69 C 72,62 128,51 196,42"
                  fill="none"
                  stroke="#1f2937"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
          <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#111827" }}>
            {clinic.doctorName || "Dr. Ananya Sen"}
          </div>
          <div style={{ fontSize: "12px", color: "#334155" }}>
            ({clinic.doctorQualification || "MD, Clinical Pathology"})
          </div>
          <div
            style={{
              marginTop: "5px",
              fontSize: "8.5px",
              fontWeight: 700,
              fontStyle: "italic",
              letterSpacing: "0.3px",
              textTransform: "uppercase",
              color: "#1f2937",
            }}
          >
            {clinic.footerCaption || "AUTHORIZED SIGNATURE AND LABORATORY STAMP"}
          </div>
        </div>
      </div>

      {/* Bottom Blue Accent Bar */}
      <div
        style={{
          height: "7px",
          width: "100%",
          background: "linear-gradient(90deg, #93b8e4 0%, #0b4ea2 55%, #083b7a 100%)",
          borderRadius: "2px",
        }}
      />
    </div>
  );
}

/* ============================================================
   VERDANT FORM 1: HIV 1 & 2 (EXACT USER CONTENT)
   ============================================================ */
function VerdantHivForm({ clinic, patient, formsData }: VerdantFormProps) {
  const f = formsData.hivAids;
  return (
    <div style={VERDANT_A4_STYLE} className="medical-a4-page">
      <div>
        <VerdantClinicHeader clinic={clinic} />
        <VerdantPatientHeader patient={patient} />

        <VerdantResultShell
          subBadge={f.reportTitle || "LABORATORY TEST REPORT"}
          heading="HIV / AIDS"
          clinicName={clinic.clinicName || "VERDANT BIOMEDICAL CENTRE"}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "39%" }}>
                  TEST
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "25%" }}>
                  VALUE
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "16%" }}>
                  UNIT
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "20%" }}>
                  REFERENCE
                </th>
              </tr>
            </thead>
            <tbody>
              {(f.rows || []).map((row, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td style={{ padding: "8px 10px", fontWeight: idx === 0 ? 700 : 500 }}>
                    {row.test}
                  </td>
                  <td style={{ padding: "8px 10px", fontWeight: 600, color: "#0b4ea2" }}>
                    {row.value}
                  </td>
                  <td style={{ padding: "8px 10px", color: "#334155" }}>{row.unit}</td>
                  <td style={{ padding: "8px 10px", color: "#334155" }}>{row.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </VerdantResultShell>

        <div style={{ fontSize: "12.5px", lineHeight: 1.56, color: "#1e293b" }}>
          <div style={{ fontWeight: 700, marginBottom: "4px", color: "#111827" }}>Note :</div>
          <p style={{ margin: "0 0 6px 0" }}>
            1. A negative result implies that no Anti HIV – 1 &amp; HIV – 2 antibodies have been detected in the sample by this method. This means that either the patient has not been exposed to HIV-1 or HIV-2 infection or the sample has been tested during the &ldquo;WINDOW PHASE&rdquo; (before the development of detectable levels of antibodies).
          </p>
          <p style={{ margin: 0 }}>
            2. A positive result suggests the possibilities of HIV-I and/or HIV-II infection. However, these results must be verified by a confirmatory test (IFA / WESTERN BLOT I-II) before pronouncing the patient positive for HIV-1 and/or HIV-2 infection.
          </p>
        </div>
      </div>

      <VerdantFooter clinic={clinic} />
    </div>
  );
}

/* ============================================================
   VERDANT FORM 2: HEPATITIS B (EXACT USER CONTENT)
   ============================================================ */
function VerdantHepatitisBForm({ clinic, patient, formsData }: VerdantFormProps) {
  const f = formsData.hepatitisB;
  return (
    <div style={VERDANT_A4_STYLE} className="medical-a4-page">
      <div>
        <VerdantClinicHeader clinic={clinic} />
        <VerdantPatientHeader patient={patient} />

        <VerdantResultShell
          subBadge={f.reportTitle || "LABORATORY TEST REPORT"}
          heading={f.departmentTitle || "SEROLOGY & IMMUNOLOGY"}
          clinicName={clinic.clinicName || "VERDANT BIOMEDICAL CENTRE"}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "39%" }}>
                  TEST
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "25%" }}>
                  VALUE
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "16%" }}>
                  UNIT
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "20%" }}>
                  REFERENCE
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "9px 10px", fontWeight: 700 }}>{f.testName}</td>
                <td style={{ padding: "9px 10px", fontWeight: 700, color: "#0b4ea2" }}>
                  {f.value}
                </td>
                <td style={{ padding: "9px 10px" }}>{f.unit}</td>
                <td style={{ padding: "9px 10px" }}>{f.reference}</td>
              </tr>
            </tbody>
          </table>
        </VerdantResultShell>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12.5px",
            marginBottom: "14px",
            border: "1px solid #cbd5e1",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
              <th style={{ width: "30%", padding: "6px 10px", textAlign: "left", fontWeight: 700, borderRight: "1px solid #cbd5e1" }}>
                Comment
              </th>
              <th style={{ padding: "6px 10px", textAlign: "left", fontWeight: 700 }}>
                Interpretation
              </th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
              <td style={{ padding: "6px 10px", borderRight: "1px solid #cbd5e1" }}>
                Non- Reactive
              </td>
              <td style={{ padding: "6px 10px" }}>Hepatitis B surface antigen absent</td>
            </tr>
            <tr>
              <td style={{ padding: "6px 10px", borderRight: "1px solid #cbd5e1" }}>
                Reactive
              </td>
              <td style={{ padding: "6px 10px" }}>Hepatitis B surface antigen present</td>
            </tr>
          </tbody>
        </table>

        <div style={{ fontSize: "12px", lineHeight: 1.5, color: "#1e293b" }}>
          <p style={{ margin: "0 0 10px 0" }}>
            Presence of Hepatitis B antigen indicates reactive result which monitors HBAg levels during the disease but cannot predict the stages of disease. Rapid card tests are screening tests, false positive and false negative results may occur due to various factors which may influence test results.
          </p>
          <div style={{ fontWeight: 700, marginBottom: "3px", color: "#111827" }}>
            Test Utility:
          </div>
          <p style={{ margin: 0 }}>
            HbsAg is the first serologic marker appearing in the serum 6-16 weeks following hepatitis B viral infection. In a typical HBV infection, HBsAg will be detected 2-4 weeks before the liver enzyme levels (ALT) become abnormal and 3-5 weeks before the patient develops jaundice. In acute cases, HbsAg usually disappears 1-2 months after the onset of symptoms. Persistence of HBsAg for more than 6 months indicates the development of either a chronic carrier state or chronic liver disease. The presence of HBsAg is frequently associated with infectivity. HbsAg when accompanied by Hepatitis Be antigen and/or hepatitis B viral DNA almost always indicates infectivity
          </p>
        </div>
      </div>

      <VerdantFooter clinic={clinic} />
    </div>
  );
}

/* ============================================================
   VERDANT FORM 3: HEPATITIS C (EXACT USER CONTENT)
   ============================================================ */
function VerdantHepatitisCForm({ clinic, patient, formsData }: VerdantFormProps) {
  const f = formsData.hepatitisC;
  return (
    <div style={VERDANT_A4_STYLE} className="medical-a4-page">
      <div>
        <VerdantClinicHeader clinic={clinic} />
        <VerdantPatientHeader patient={patient} />

        <VerdantResultShell
          subBadge={f.reportTitle || "LABORATORY TEST REPORT"}
          heading={f.departmentTitle || "SEROLOGY & IMMUNOLOGY"}
          clinicName={clinic.clinicName || "VERDANT BIOMEDICAL CENTRE"}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "39%" }}>
                  TEST
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "25%" }}>
                  VALUE
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "16%" }}>
                  UNIT
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "20%" }}>
                  REFERENCE
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "9px 10px", fontWeight: 700 }}>{f.testName}</td>
                <td style={{ padding: "9px 10px", fontWeight: 700, color: "#0b4ea2" }}>
                  {f.value}
                </td>
                <td style={{ padding: "9px 10px" }}>{f.unit}</td>
                <td style={{ padding: "9px 10px" }}>{f.reference}</td>
              </tr>
            </tbody>
          </table>
        </VerdantResultShell>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12.5px",
            marginBottom: "14px",
            border: "1px solid #cbd5e1",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
              <th style={{ width: "30%", padding: "6px 10px", textAlign: "left", fontWeight: 700, borderRight: "1px solid #cbd5e1" }}>
                Comment
              </th>
              <th style={{ padding: "6px 10px", textAlign: "left", fontWeight: 700 }}>
                Interpretation
              </th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
              <td style={{ padding: "6px 10px", borderRight: "1px solid #cbd5e1" }}>
                Non- Reactive
              </td>
              <td style={{ padding: "6px 10px" }}>
                Absence of antibodies to the Hepatitis C virus
              </td>
            </tr>
            <tr>
              <td style={{ padding: "6px 10px", borderRight: "1px solid #cbd5e1" }}>
                Reactive
              </td>
              <td style={{ padding: "6px 10px" }}>
                Presence of antibodies to Hepatitis C virus
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ fontSize: "12px", lineHeight: 1.48, color: "#1e293b" }}>
          <p style={{ margin: "0 0 10px 0" }}>
            Presence of Hepatitis B antigen indicates reactive result which monitors HBAg levels during the disease but cannot predict the stages of disease. Rapid card tests are screening tests, false positive and false negative results may occur due to various factors which may influence test results.
          </p>
          <p style={{ margin: "0 0 3px 0" }}>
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
      </div>

      <VerdantFooter clinic={clinic} />
    </div>
  );
}

/* ============================================================
   VERDANT FORM 4: SYPHILIS (EXACT USER CONTENT)
   ============================================================ */
function VerdantSyphilisForm({ clinic, patient, formsData }: VerdantFormProps) {
  const f = formsData.syphilis;
  return (
    <div style={VERDANT_A4_STYLE} className="medical-a4-page">
      <div>
        <VerdantClinicHeader clinic={clinic} />
        <VerdantPatientHeader patient={patient} />

        <VerdantResultShell
          subBadge={f.reportTitle || "LABORATORY TEST REPORT"}
          heading={f.testName || "VDRL (RPR) for Syphilis"}
          clinicName={clinic.clinicName || "VERDANT BIOMEDICAL CENTRE"}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "39%" }}>
                  TEST
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "25%" }}>
                  VALUE
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "16%" }}>
                  UNIT
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontWeight: 700, width: "20%" }}>
                  REFERENCE
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "9px 10px", fontWeight: 700 }}>{f.testName}</td>
                <td style={{ padding: "9px 10px", fontWeight: 700, color: "#0b4ea2" }}>
                  {f.value}
                </td>
                <td style={{ padding: "9px 10px" }}>{f.unit}</td>
                <td style={{ padding: "9px 10px" }}>{f.reference}</td>
              </tr>
            </tbody>
          </table>
        </VerdantResultShell>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12.5px",
            marginBottom: "14px",
            border: "1px solid #cbd5e1",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
              <th style={{ width: "22%", padding: "6px 10px", textAlign: "left", fontWeight: 700, borderRight: "1px solid #cbd5e1" }}>
                Result
              </th>
              <th style={{ padding: "6px 10px", textAlign: "left", fontWeight: 700 }}>
                Remarks
              </th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
              <td style={{ padding: "6px 10px", borderRight: "1px solid #cbd5e1" }}>
                Reactive
              </td>
              <td style={{ padding: "6px 10px" }}>
                Indicates the presence of IgM &amp; IgG antibodies against non-treponemal antigens
              </td>
            </tr>
            <tr>
              <td style={{ padding: "6px 10px", borderRight: "1px solid #cbd5e1" }}>
                Non-Reactive
              </td>
              <td style={{ padding: "6px 10px" }}>
                Indicates absence of IgM &amp; IgG antibodies against non-treponemal antigens
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ fontSize: "12px", lineHeight: 1.48, color: "#1e293b" }}>
          <div style={{ marginBottom: "4px", fontWeight: 700, color: "#111827" }}>
            Note:
          </div>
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
          <p style={{ margin: "0 0 10px 0" }}>
            5. False negative reaction may be due to processing of sample collected early in the course of disease, immunosuppression and due to prozone effect.
          </p>
          <div style={{ fontWeight: 700, marginBottom: "2px", color: "#111827" }}>
            Uses: -
          </div>
          <p style={{ margin: 0 }}>
            To screen for presence and monitor the progression of Syphilis infection. - To assess the response to therapy (decreasing titres) in patients being treated for Syphilis.
          </p>
        </div>
      </div>

      <VerdantFooter clinic={clinic} />
    </div>
  );
}

/* ============================================================
   VERDANT FORM 5: TUBERCULOSIS (EXACT USER CONTENT)
   ============================================================ */
function VerdantTuberculosisForm({ clinic, patient, formsData }: VerdantFormProps) {
  const f = formsData.tuberculosis;
  return (
    <div style={VERDANT_A4_STYLE} className="medical-a4-page">
      <div>
        <VerdantClinicHeader clinic={clinic} />
        <VerdantPatientHeader patient={patient} />

        <VerdantResultShell
          subBadge={f.reportTitle || "LABORATORY TEST REPORT"}
          heading={f.subHeading || "Quantiferon TB Gold(QFT)"}
          clinicName={clinic.clinicName || "VERDANT BIOMEDICAL CENTRE"}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13.5px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #cbd5e1" }}>
                <th style={{ textAlign: "left", padding: "9px 12px", fontWeight: 700, width: "44%" }}>
                  TEST
                </th>
                <th style={{ textAlign: "center", padding: "9px 12px", fontWeight: 700, width: "34%" }}>
                  Value Observed
                </th>
                <th style={{ textAlign: "right", padding: "9px 12px", fontWeight: 700, width: "22%" }}>
                  UNIT
                </th>
              </tr>
            </thead>
            <tbody>
              {(f.rows || []).map((row, idx) => {
                const isResults = row.test.toLowerCase().includes("result");
                return (
                  <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td style={{ padding: "11px 12px", fontWeight: 500 }}>{row.test}</td>
                    <td
                      style={{
                        padding: "11px 12px",
                        textAlign: "center",
                        fontWeight: isResults ? 700 : 500,
                        color: isResults ? "#0b4ea2" : "#111827",
                      }}
                    >
                      {row.value}
                    </td>
                    <td style={{ padding: "11px 12px", textAlign: "right", color: "#334155" }}>
                      {row.unit}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </VerdantResultShell>
      </div>

      <VerdantFooter clinic={clinic} />
    </div>
  );
}

/* ============================================================
   VERDANT FORM 6: MEDICAL REPORT / CERTIFICATE (EXACT USER CONTENT)
   ============================================================ */
function VerdantMedicalCertificateForm({
  clinic,
  patient,
  formsData,
}: VerdantFormProps) {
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
    <div style={VERDANT_A4_STYLE} className="medical-a4-page">
      <div>
        <VerdantClinicHeader clinic={clinic} />

        <div
          style={{
            textAlign: "center",
            margin: "10px 0 8px 0",
          }}
        >
          <div
            style={{
              fontSize: "16px",
              fontWeight: 800,
              textTransform: "uppercase",
              color: "#111827",
              letterSpacing: "0.4px",
            }}
          >
            {mc.reportTitle || "MEDICAL CERTIFICATE"}
          </div>
          <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "4px" }}>
            This is to certify that I have carefully examined the person whose particulars are mentioned below.
          </div>
        </div>

        <div
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: "4px",
            overflow: "hidden",
            marginBottom: "14px",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px" }}>
            <tbody>
              {rows.map(([num, label, value], idx) => (
                <tr
                  key={num}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                    borderBottom: idx < rows.length - 1 ? "1px solid #e2e8f0" : undefined,
                  }}
                >
                  <td
                    style={{
                      width: "34px",
                      padding: "8px 6px",
                      textAlign: "center",
                      fontWeight: 700,
                      color: "#0b4ea2",
                      borderRight: "1px solid #e2e8f0",
                    }}
                  >
                    {num}
                  </td>
                  <td
                    style={{
                      width: "38%",
                      padding: "8px 10px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      borderRight: "1px solid #e2e8f0",
                    }}
                  >
                    {label}
                  </td>
                  <td
                    style={{
                      padding: "8px 10px",
                      whiteSpace: "pre-line",
                      lineHeight: 1.4,
                    }}
                  >
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ fontSize: "12.5px", lineHeight: 1.54, color: "#1e293b" }}>
          <p style={{ margin: "0 0 8px 0", fontWeight: 600, color: "#111827" }}>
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
                <p key={idx} style={{ margin: "0 0 6px 0" }}>
                  {formattedClause}
                </p>
              );
            })}
        </div>
      </div>

      <VerdantFooter clinic={clinic} />
    </div>
  );
}

export function RenderVerdantBiomedicalForm({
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
  switch (formKey) {
    case "hiv_aids":
      return <VerdantHivForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "hepatitis_b":
      return (
        <VerdantHepatitisBForm clinic={clinic} patient={patient} formsData={formsData} />
      );
    case "hepatitis_c":
      return (
        <VerdantHepatitisCForm clinic={clinic} patient={patient} formsData={formsData} />
      );
    case "syphilis":
      return (
        <VerdantSyphilisForm clinic={clinic} patient={patient} formsData={formsData} />
      );
    case "tuberculosis":
      return (
        <VerdantTuberculosisForm clinic={clinic} patient={patient} formsData={formsData} />
      );
    case "medical_certificate":
      return (
        <VerdantMedicalCertificateForm
          clinic={clinic}
          patient={patient}
          formsData={formsData}
        />
      );
  }
}
