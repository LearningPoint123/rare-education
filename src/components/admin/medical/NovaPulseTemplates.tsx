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

interface NovaFormProps {
  clinic: MedicalClinicConfig;
  patient: MedicalPatientData;
  formsData: MedicalFormsData;
}

const NOVA_A4_STYLE: React.CSSProperties = {
  width: "210mm",
  minHeight: "296mm",
  padding: "10mm 14mm 10mm 14mm",
  backgroundColor: "#ffffff",
  color: "#111111",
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

function NovaClinicHeader({ clinic }: { clinic: MedicalClinicConfig }) {
  const showCustomLogo =
    clinic.logoMode === "custom" && Boolean(clinic.logoUrl?.trim());
  const shortEmblemTag =
    (clinic.clinicName || "NOVA PULSE")
      .trim()
      .split(/\s+/)[0]
      ?.toUpperCase() || "NOVA";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        marginBottom: "8px",
      }}
    >
      {/* Top-Left Logo / Emblem (Reference Image Layout) */}
      <div style={{ flexShrink: 0, paddingTop: "2px" }}>
        {showCustomLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={clinic.logoUrl}
            alt={clinic.clinicName || "Clinic Logo"}
            crossOrigin={clinic.logoUrl.startsWith("http") ? "anonymous" : undefined}
            style={{
              maxWidth: "96px",
              maxHeight: "76px",
              width: "auto",
              height: "auto",
              objectFit: "contain",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <svg
              viewBox="0 0 90 78"
              width="76"
              height="66"
              aria-label="Diagnostic Centre Emblem"
              style={{ display: "block" }}
            >
              <circle
                cx="45"
                cy="39"
                r="34"
                fill="#ffffff"
                stroke="#1e3a8a"
                strokeWidth="2.4"
              />
              {[18, 23, 28, 33, 38, 43, 48, 53, 58].map((yPos) => {
                const isArm = yPos >= 31 && yPos <= 46;
                const xStart = isArm ? 16 : 36;
                const width = isArm ? 58 : 18;
                return (
                  <rect
                    key={yPos}
                    x={xStart}
                    y={yPos}
                    width={width}
                    height="3.2"
                    fill="#dc2626"
                  />
                );
              })}
            </svg>
            <div
              style={{
                border: "1.4px solid #1e3a8a",
                padding: "1px 10px",
                fontSize: "10.5px",
                fontWeight: 800,
                letterSpacing: "1.2px",
                color: "#1e3a8a",
                backgroundColor: "#ffffff",
                marginTop: "-3px",
              }}
            >
              {shortEmblemTag}
            </div>
          </div>
        )}
      </div>

      {/* Top-Right Bold Sans-Serif Clinic Name & Right-Aligned Address */}
      <div style={{ textAlign: "right", flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: (clinic.clinicName || "").length > 30 ? "22px" : "26px",
            fontWeight: 700,
            color: "#111111",
            lineHeight: 1.15,
            letterSpacing: "-0.2px",
            marginBottom: "6px",
          }}
        >
          {clinic.clinicName || "NOVA PULSE DIAGNOSTICS"}
        </div>
        {clinic.clinicAddressLine1 && (
          <div style={{ fontSize: "11px", lineHeight: 1.42, color: "#1f2937" }}>
            {clinic.clinicAddressLine1}
          </div>
        )}
        {clinic.clinicAddressLine2 && (
          <div style={{ fontSize: "11px", lineHeight: 1.42, color: "#1f2937" }}>
            {clinic.clinicAddressLine2}
          </div>
        )}
      </div>
    </div>
  );
}

function NovaTitlePill({ title }: { title: string }) {
  return (
    <div
      style={{
        position: "relative",
        textAlign: "center",
        margin: "4px 0 10px 0",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          borderTop: "1.5px solid #111111",
          zIndex: 0,
        }}
      />
      <span
        style={{
          position: "relative",
          zIndex: 1,
          display: "inline-block",
          backgroundColor: "#ffffff",
          border: "1.5px solid #111111",
          borderRadius: "8px",
          padding: "3px 32px",
          fontSize: "15px",
          fontWeight: 700,
          letterSpacing: "0.4px",
          textTransform: "uppercase",
          color: "#111111",
        }}
      >
        {title}
      </span>
    </div>
  );
}

function NovaPatientHeader({ patient }: { patient: MedicalPatientData }) {
  const leftRows: Array<[string, string, boolean?]> = [
    ["Reg. Date", patient.regDate || "—", false],
    ["Name", patient.patientName || "—", true],
    ["Reg. No", patient.regNo || "—", true],
    ["Ref By", patient.refBy || "SELF", false],
    ["Sample Type", patient.sampleType || "Serum", false],
  ];

  const rightRows: Array<[string, string, boolean?]> = [
    ["Sample Collection Date", patient.sampleCollectionDate || "—", false],
    ["Print Date", patient.printDate || "—", false],
    ["Age / Sex", formatAgeSexDisplay(patient), true],
    ["Reg. Centre", patient.regCentre || "—", false],
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.1fr 1fr",
        gap: "18px",
        alignItems: "start",
        paddingBottom: "10px",
        marginBottom: "14px",
        borderBottom: "1.5px solid #111111",
        fontSize: "12.5px",
        lineHeight: 1.56,
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          {leftRows.map(([label, val, bold]) => (
            <tr key={label}>
              <td
                style={{
                  width: "92px",
                  whiteSpace: "nowrap",
                  verticalAlign: "top",
                  padding: "1.5px 4px 1.5px 0",
                }}
              >
                {label}
              </td>
              <td style={{ width: "12px", verticalAlign: "top", padding: "1.5px 4px" }}>
                :
              </td>
              <td
                style={{
                  fontWeight: bold ? 700 : 400,
                  verticalAlign: "top",
                  padding: "1.5px 0",
                }}
              >
                {val}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          {rightRows.map(([label, val, bold]) => (
            <tr key={label}>
              <td
                style={{
                  width: "148px",
                  whiteSpace: "nowrap",
                  verticalAlign: "top",
                  padding: "1.5px 4px 1.5px 0",
                }}
              >
                {label}
              </td>
              <td style={{ width: "12px", verticalAlign: "top", padding: "1.5px 4px" }}>
                :
              </td>
              <td
                style={{
                  fontWeight: bold ? 700 : 400,
                  verticalAlign: "top",
                  padding: "1.5px 0",
                }}
              >
                {val}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NovaEndOfReport() {
  return (
    <div style={{ margin: "16px 0 8px 0" }}>
      <hr
        style={{
          border: "none",
          borderTop: "1px solid #334155",
          width: "66%",
          margin: "0 auto 6px auto",
        }}
      />
      <div
        style={{
          textAlign: "center",
          fontSize: "12.5px",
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

function NovaFooter({
  clinic,
  showEndOfReport = true,
}: {
  clinic: MedicalClinicConfig;
  showEndOfReport?: boolean;
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const arcId = `nova-stamp-arc-${uid}`;

  const stampLines = (clinic.stampCircleTitle || "NOVA PULSE\nDIAGNOSTICS\nCENTRE")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const subtitleText = (
    clinic.stampCircleSubtitle || "AUTHORIZE LAB USE ONLY"
  ).toUpperCase();

  return (
    <div style={{ marginTop: "16px" }}>
      {showEndOfReport && <NovaEndOfReport />}

      {/* Bottom Row: Left Stamp + Right Signature & Doctor (Reference Layout) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginTop: "10px",
          gap: "20px",
        }}
      >
        {/* Bottom-Left Laboratory Stamp */}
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
                width: "104px",
                height: "104px",
                objectFit: "contain",
                display: "block",
              }}
            />
          ) : (
            <svg
              viewBox="0 0 180 180"
              width="104"
              height="104"
              aria-label="Laboratory Official Stamp"
              style={{
                display: "block",
                transform: "rotate(-6deg)",
              }}
            >
              <defs>
                <path id={arcId} d="M 41,94 A 49,49 0 1,1 139,94" fill="none" />
              </defs>
              <circle cx="90" cy="90" r="82" fill="none" stroke="#1127b8" strokeWidth="3" />
              <circle cx="90" cy="90" r="76" fill="none" stroke="#1127b8" strokeWidth="1.3" />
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
              <circle cx="90" cy="90" r="56" fill="none" stroke="#1127b8" strokeWidth="1.4" />
              <circle cx="90" cy="90" r="41" fill="none" stroke="#1127b8" strokeWidth="1.2" />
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
              <text
                x="90"
                y={stampLines.length === 3 ? 78 : stampLines.length === 2 ? 85 : 94}
                textAnchor="middle"
                fill="#1127b8"
                fontFamily="Arial, Helvetica, sans-serif"
                fontWeight="900"
                fontSize={stampLines.some((l) => l.length > 10) ? "11.2" : "13.2"}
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

        {/* Bottom-Right Doctor Signature + Name & Qualification */}
        <div style={{ minWidth: "240px", textAlign: "left", paddingRight: "4px" }}>
          <div
            style={{
              height: "52px",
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
                  maxWidth: "155px",
                  maxHeight: "50px",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            ) : (
              <svg viewBox="0 0 220 100" width="145" height="54" aria-label="Doctor Handwritten Signature">
                <path
                  d="M 18,62 C 30,45 48,14 40,8 C 32,3 22,22 25,44 C 27,59 38,67 45,54 C 49,47 45,42 40,46 C 34,51 22,72 16,66 C 12,62 24,49 38,44 C 48,40 53,35 58,41 C 61,44 58,50 64,46 C 69,43 72,37 77,42 C 81,46 86,34 91,31 C 95,29 94,39 101,37 C 107,35 113,26 121,25 C 128,24 121,42 117,45 C 124,39 135,28 142,33 C 146,36 142,45 148,43 C 154,41 163,29 170,28 C 175,27 168,54 157,74 C 152,82 146,79 152,69 C 160,57 180,45 198,42"
                  fill="none"
                  stroke="#1d369c"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 28,69 C 72,62 128,51 196,42"
                  fill="none"
                  stroke="#1d369c"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <circle cx="177" cy="24" r="1.8" fill="#1d369c" />
                <circle cx="206" cy="43" r="1.7" fill="#1d369c" />
              </svg>
            )}
          </div>
          <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#111111", lineHeight: 1.35 }}>
            {clinic.doctorName || "Dr. R. K. Verma"}
          </div>
          <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#111111", lineHeight: 1.35 }}>
            {clinic.doctorQualification || "MD, Pathology"}
          </div>
          <div
            style={{
              marginTop: "6px",
              fontSize: "8.5px",
              fontWeight: 700,
              fontStyle: "italic",
              letterSpacing: "0.3px",
              textTransform: "uppercase",
              color: "#111111",
            }}
          >
            {clinic.footerCaption || "AUTHORIZED SIGNATURE AND LABORATORY STAMP"}
          </div>
        </div>
      </div>
    </div>
  );
}

function NovaUnderlinedTestTable({
  headers = ["TEST", "VALUE", "UNIT", "REFERENCE"],
  rows,
}: {
  headers?: [string, string, string, string];
  rows: Array<{ test: string; value: string; unit: string; reference: string }>;
}) {
  return (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: "13px",
        marginBottom: "16px",
      }}
    >
      <thead>
        <tr>
          <th
            style={{
              textAlign: "left",
              padding: "0 8px 6px 0",
              fontWeight: 700,
              textDecoration: "underline",
              width: "39%",
            }}
          >
            {headers[0]}
          </th>
          <th
            style={{
              textAlign: "left",
              padding: "0 8px 6px 0",
              fontWeight: 700,
              textDecoration: "underline",
              width: "25%",
            }}
          >
            {headers[1]}
          </th>
          <th
            style={{
              textAlign: "left",
              padding: "0 8px 6px 0",
              fontWeight: 700,
              textDecoration: "underline",
              width: "16%",
            }}
          >
            {headers[2]}
          </th>
          <th
            style={{
              textAlign: "left",
              padding: "0 0 6px 0",
              fontWeight: 700,
              textDecoration: "underline",
              width: "20%",
            }}
          >
            {headers[3]}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, idx) => (
          <tr key={idx}>
            <td style={{ padding: "5px 8px 5px 0", fontWeight: idx === 0 ? 700 : 400 }}>
              {row.test}
            </td>
            <td style={{ padding: "5px 8px 5px 0", fontWeight: 400 }}>{row.value}</td>
            <td style={{ padding: "5px 8px 5px 0" }}>{row.unit}</td>
            <td style={{ padding: "5px 0" }}>{row.reference}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NovaDashedTable({
  headingLeft,
  headingRight,
  rows,
}: {
  headingLeft: string;
  headingRight: string;
  rows: Array<[string, string]>;
}) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ fontSize: "12.5px", fontWeight: 700, marginBottom: "4px" }}>
        {headingLeft} / {headingRight} :
      </div>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "12.5px",
          lineHeight: 1.48,
          borderTop: "1.2px dashed #334155",
          borderBottom: "1.2px dashed #334155",
        }}
      >
        <tbody>
          {rows.map(([left, right], idx) => (
            <tr
              key={left}
              style={{
                borderBottom: idx < rows.length - 1 ? "1px dashed #64748b" : undefined,
              }}
            >
              <td style={{ width: "26%", padding: "6px 8px 6px 0", verticalAlign: "top" }}>
                {left}
              </td>
              <td style={{ padding: "6px 0", verticalAlign: "top" }}>{right}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================
   NOVA PULSE FORM 1: HIV 1 & 2 (EXACT USER DETAILS)
   ============================================================ */
function NovaHivForm({ clinic, patient, formsData }: NovaFormProps) {
  const f = formsData.hivAids;
  return (
    <div style={NOVA_A4_STYLE} className="medical-a4-page">
      <div>
        <NovaClinicHeader clinic={clinic} />
        <NovaTitlePill title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <NovaPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "14.5px",
            fontWeight: 700,
            textDecoration: "underline",
            margin: "0 0 12px 0",
          }}
        >
          HIV 1 &amp; 2
        </div>

        <NovaUnderlinedTestTable rows={f.rows || []} />

        <div style={{ fontSize: "13px", lineHeight: 1.56, color: "#111111", marginTop: "10px" }}>
          <p style={{ margin: "0 0 6px 0" }}>
            1. A negative result implies that no Anti HIV – 1 &amp; HIV – 2 antibodies have been detected in the sample by this method. This means that either the patient has not been exposed to HIV-1 or HIV-2 infection or the sample has been tested during the &ldquo;WINDOW PHASE&rdquo; (before the development of detectable levels of antibodies).
          </p>
          <p style={{ margin: 0 }}>
            2. A positive result suggests the possibilities of HIV-I and/or HIV-II infection. However, these results must be verified by a confirmatory test (IFA / WESTERN BLOT I-II) before pronouncing the patient positive for HIV-1 and/or HIV-2 infection.
          </p>
        </div>

        <NovaEndOfReport />
      </div>

      <NovaFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   NOVA PULSE FORM 2: HEPATITIS B (EXACT USER DETAILS)
   ============================================================ */
function NovaHepatitisBForm({ clinic, patient, formsData }: NovaFormProps) {
  const f = formsData.hepatitisB;
  return (
    <div style={NOVA_A4_STYLE} className="medical-a4-page">
      <div>
        <NovaClinicHeader clinic={clinic} />
        <NovaTitlePill title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <NovaPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "14.5px",
            fontWeight: 700,
            textDecoration: "underline",
            textTransform: "uppercase",
            margin: "0 0 12px 0",
          }}
        >
          {f.departmentTitle || "SEROLOGY & IMMUNOLOGY"}
        </div>

        <NovaUnderlinedTestTable
          rows={[
            {
              test: f.testName,
              value: f.value,
              unit: f.unit,
              reference: f.reference,
            },
          ]}
        />

        <NovaDashedTable
          headingLeft="Comment"
          headingRight="Interpretation"
          rows={[
            ["Non- Reactive", "Hepatitis B surface antigen absent"],
            ["Reactive", "Hepatitis B surface antigen present"],
          ]}
        />

        <div style={{ fontSize: "12.5px", lineHeight: 1.5, color: "#111111" }}>
          <p style={{ margin: "0 0 10px 0" }}>
            Presence of Hepatitis B antigen indicates reactive result which monitors HBAg levels during the disease but cannot predict the stages of disease. Rapid card tests are screening tests, false positive and false negative results may occur due to various factors which may influence test results.
          </p>
          <div style={{ fontWeight: 700, marginBottom: "4px" }}>Test Utility:</div>
          <p style={{ margin: 0 }}>
            HbsAg is the first serologic marker appearing in the serum 6-16 weeks following hepatitis B viral infection. In a typical HBV infection, HBsAg will be detected 2-4 weeks before the liver enzyme levels (ALT) become abnormal and 3-5 weeks before the patient develops jaundice. In acute cases, HbsAg usually disappears 1-2 months after the onset of symptoms. Persistence of HBsAg for more than 6 months indicates the development of either a chronic carrier state or chronic liver disease. The presence of HBsAg is frequently associated with infectivity. HbsAg when accompanied by Hepatitis Be antigen and/or hepatitis B viral DNA almost always indicates infectivity
          </p>
        </div>

        <NovaEndOfReport />
      </div>

      <NovaFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   NOVA PULSE FORM 3: HEPATITIS C (EXACT USER DETAILS)
   ============================================================ */
function NovaHepatitisCForm({ clinic, patient, formsData }: NovaFormProps) {
  const f = formsData.hepatitisC;
  return (
    <div style={NOVA_A4_STYLE} className="medical-a4-page">
      <div>
        <NovaClinicHeader clinic={clinic} />
        <NovaTitlePill title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <NovaPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "14.5px",
            fontWeight: 700,
            textDecoration: "underline",
            textTransform: "uppercase",
            margin: "0 0 12px 0",
          }}
        >
          {f.departmentTitle || "SEROLOGY & IMMUNOLOGY"}
        </div>

        <NovaUnderlinedTestTable
          rows={[
            {
              test: f.testName,
              value: f.value,
              unit: f.unit,
              reference: f.reference,
            },
          ]}
        />

        <NovaDashedTable
          headingLeft="Comment"
          headingRight="Interpretation"
          rows={[
            ["Non- Reactive", "Absence of antibodies to the Hepatitis C virus"],
            ["Reactive", "Presence of antibodies to Hepatitis C virus"],
          ]}
        />

        <div style={{ fontSize: "12.5px", lineHeight: 1.48, color: "#111111" }}>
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

        <NovaEndOfReport />
      </div>

      <NovaFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   NOVA PULSE FORM 4: SYPHILIS (EXACT USER DETAILS)
   ============================================================ */
function NovaSyphilisForm({ clinic, patient, formsData }: NovaFormProps) {
  const f = formsData.syphilis;
  return (
    <div style={NOVA_A4_STYLE} className="medical-a4-page">
      <div>
        <NovaClinicHeader clinic={clinic} />
        <NovaTitlePill title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <NovaPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "14.5px",
            fontWeight: 700,
            textDecoration: "underline",
            margin: "0 0 12px 0",
          }}
        >
          {f.testName || "VDRL (RPR) for Syphilis"}
        </div>

        <NovaUnderlinedTestTable
          rows={[
            {
              test: f.testName,
              value: f.value,
              unit: f.unit,
              reference: f.reference,
            },
          ]}
        />

        <NovaDashedTable
          headingLeft="Result"
          headingRight="Remarks"
          rows={[
            [
              "Reactive",
              "Indicates the presence of IgM & IgG antibodies against non-treponemal antigens",
            ],
            [
              "Non-Reactive",
              "Indicates absence of IgM & IgG antibodies against non-treponemal antigens",
            ],
          ]}
        />

        <div style={{ fontSize: "12.5px", lineHeight: 1.48, color: "#111111" }}>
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
          <p style={{ margin: "0 0 10px 0" }}>
            5. False negative reaction may be due to processing of sample collected early in the course of disease, immunosuppression and due to prozone effect.
          </p>
          <div style={{ fontWeight: 700, marginBottom: "2px" }}>Uses: -</div>
          <p style={{ margin: 0 }}>
            To screen for presence and monitor the progression of Syphilis infection. - To assess the response to therapy (decreasing titres) in patients being treated for Syphilis.
          </p>
        </div>

        <NovaEndOfReport />
      </div>

      <NovaFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   NOVA PULSE FORM 5: TUBERCULOSIS (EXACT USER DETAILS)
   ============================================================ */
function NovaTuberculosisForm({ clinic, patient, formsData }: NovaFormProps) {
  const f = formsData.tuberculosis;
  return (
    <div style={NOVA_A4_STYLE} className="medical-a4-page">
      <div>
        <NovaClinicHeader clinic={clinic} />
        <NovaTitlePill title={f.reportTitle || "LABORATORY TEST REPORT"} />
        <NovaPatientHeader patient={patient} />

        <div
          style={{
            textAlign: "center",
            fontSize: "14.5px",
            fontWeight: 700,
            textDecoration: "underline",
            margin: "0 0 14px 0",
          }}
        >
          {f.subHeading || "Quantiferon TB Gold(QFT)"}
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "13.5px",
            marginBottom: "24px",
            borderBottom: "1.2px dashed #475569",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  textAlign: "left",
                  padding: "0 10px 8px 0",
                  fontWeight: 700,
                  textDecoration: "underline",
                  width: "42%",
                }}
              >
                TEST
              </th>
              <th
                style={{
                  textAlign: "center",
                  padding: "0 10px 8px 10px",
                  fontWeight: 700,
                  textDecoration: "underline",
                  width: "36%",
                }}
              >
                Value Observed
              </th>
              <th
                style={{
                  textAlign: "right",
                  padding: "0 0 8px 10px",
                  fontWeight: 700,
                  textDecoration: "underline",
                  width: "22%",
                }}
              >
                UNIT
              </th>
            </tr>
          </thead>
          <tbody>
            {(f.rows || []).map((row, idx) => {
              const isResults = row.test.toLowerCase().includes("result");
              return (
                <tr key={idx}>
                  <td style={{ padding: "10px 10px 10px 0", fontWeight: 400 }}>{row.test}</td>
                  <td
                    style={{
                      padding: "10px 10px",
                      textAlign: "center",
                      fontWeight: isResults ? 700 : 400,
                    }}
                  >
                    {row.value}
                  </td>
                  <td style={{ padding: "10px 0 10px 10px", textAlign: "right" }}>
                    {row.unit}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <NovaEndOfReport />
      </div>

      <NovaFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

/* ============================================================
   NOVA PULSE FORM 6: MEDICAL FITNESS CERTIFICATE (EXACT USER DETAILS)
   ============================================================ */
function NovaMedicalCertificateForm({
  clinic,
  patient,
  formsData,
}: NovaFormProps) {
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
    <div style={NOVA_A4_STYLE} className="medical-a4-page">
      <div>
        <NovaClinicHeader clinic={clinic} />
        <NovaTitlePill title={mc.reportTitle || "MEDICAL CERTIFICATE"} />

        <div
          style={{
            textAlign: "center",
            fontSize: "13.5px",
            margin: "8px 0 12px 0",
            color: "#111111",
          }}
        >
          This is to certify that I have carefully examined the person whose particulars are mentioned below.
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "14px",
            fontSize: "13px",
            borderTop: "1.4px solid #111111",
            borderBottom: "1.4px solid #111111",
          }}
        >
          <tbody>
            {rows.map(([num, label, value]) => (
              <tr key={num} style={{ borderBottom: "1px dashed #64748b" }}>
                <td
                  style={{
                    width: "34px",
                    padding: "8px 6px",
                    textAlign: "center",
                    fontWeight: 700,
                    verticalAlign: "middle",
                  }}
                >
                  {num}
                </td>
                <td
                  style={{
                    width: "39%",
                    padding: "8px 8px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    verticalAlign: "middle",
                  }}
                >
                  {label}
                </td>
                <td
                  style={{
                    padding: "8px 8px",
                    whiteSpace: "pre-line",
                    lineHeight: 1.4,
                    verticalAlign: "middle",
                  }}
                >
                  <span style={{ marginRight: "8px" }}>:</span>
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <NovaEndOfReport />

        <div style={{ fontSize: "13px", lineHeight: 1.54, color: "#111111", marginTop: "8px" }}>
          <p style={{ margin: "0 0 8px 0" }}>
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
                <p key={idx} style={{ margin: "0 0 6px 0", textAlign: "left" }}>
                  {formattedClause}
                </p>
              );
            })}
        </div>
      </div>

      <NovaFooter clinic={clinic} showEndOfReport={false} />
    </div>
  );
}

export function RenderNovaPulseForm({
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
      return <NovaHivForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "hepatitis_b":
      return <NovaHepatitisBForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "hepatitis_c":
      return <NovaHepatitisCForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "syphilis":
      return <NovaSyphilisForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "tuberculosis":
      return <NovaTuberculosisForm clinic={clinic} patient={patient} formsData={formsData} />;
    case "medical_certificate":
      return (
        <NovaMedicalCertificateForm
          clinic={clinic}
          patient={patient}
          formsData={formsData}
        />
      );
  }
}
