import { useState } from "react"
import svgPaths from "../../imports/svg-mjzwtgf3j9"
import imgImage from "figma:asset/a2217581672e8379b931b48e4d2b6c020e35c6c0.png"
import type { EvaluationItem } from "../../types/feedback"
import { ResultsStep, UserQueryDisplay, ClarificationStep, OpenClarificationStep, PartialClarificationStep } from "../PublicInquiryPageWithSmartNav"

interface AnswerPreviewProps {
  item: EvaluationItem
}

export function AnswerPreview({ item }: AnswerPreviewProps) {
  const [showAdditional, setShowAdditional] = useState(true)
  const { parsedAnswer, question } = item
  if (!parsedAnswer) return null
  const { mainTopic, infoPages, additionalTopics, contactFormUrl } = parsedAnswer

  // Map parsedAnswer → shape expected by ResultsStep
  const detectedTopic = {
    fullTitle: mainTopic ?? "",
    links: (infoPages ?? []).map((p) => ({ title: p.title, url: p.url })),
    contactFormUrl,
  }

  // Map string[] → {id, title, subtitle} for additionalTopics
  const mappedAdditionalTopics = (additionalTopics ?? []).map((t, i) => {
    const [title, subtitle] = t.split("|").map((s) => s.trim())
    return { id: `topic-${i}`, title: title ?? t, subtitle: subtitle ?? "" }
  })

  // Parse clarification-options rawAnswer → { question, options[] }
  const parsedClarificationTopic = (() => {
    if (item.actionType !== "clarification-options") return null
    const raw = item.rawAnswer ?? ""
    // Strip leading "? "
    const body = raw.replace(/^\?\s*/, "")
    // Extract numbered options: lines like "1?? label"
    const optionRegex = /^(\d+)\?\?\s*(.+)$/gm
    const options: { id: string; number: string; label: string }[] = []
    let m: RegExpExecArray | null
    let firstOptionIndex = body.length
    while ((m = optionRegex.exec(body)) !== null) {
      if (m.index < firstOptionIndex) firstOptionIndex = m.index
      const isOther = m[2].includes("אחר") && m[2].includes("פרט")
      if (!isOther) options.push({ id: m[1], number: m[1], label: m[2].trim() })
    }
    const question = body.substring(0, firstOptionIndex).trim()
    return { question, options }
  })()

  return (
    <div dir="rtl" className="flex flex-col min-h-full">
      {/* ── Blue site header — identical to main page ──────────────────── */}
      <div
        className="w-full h-[65px] flex items-center justify-between px-4 md:px-8 shrink-0"
        style={{
          backgroundImage:
            "linear-gradient(141.916deg, rgb(2, 95, 219) 2.3594%, rgb(2, 95, 219) 35.708%, rgb(11, 54, 104) 97.641%)",
        }}
      >
        {/* Logo — same SVG as GovIlLogo in main page */}
        <div className="relative h-[52.256px] w-[116.88px]">
          <div className="absolute inset-[11.96%_0.49%_20.29%_74.88%]">
            <div className="absolute inset-[-1.62%_-2%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 29.9367 36.5504">
                <g id="Group 19079">
                  <path d={svgPaths.p2d862d00} stroke="var(--stroke-0, white)" strokeMiterlimit="10" strokeWidth="1.14992" />
                  <path d={svgPaths.p3e4c1000} stroke="var(--stroke-0, white)" strokeMiterlimit="10" strokeWidth="0.383974" />
                  <path d={svgPaths.pe4cbb00} fill="var(--fill-0, #0071AD)" />
                  <path d={svgPaths.p23661300} fill="var(--fill-0, #0071AD)" />
                  <path d={svgPaths.p167bef40} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p14f92c00} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p19167fc0} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p1eeb1a0} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p2514ba80} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p17024800} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p31972070} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p325c2300} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p2bd1b180} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p21196100} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p3cf71680} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p1c616400} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p5f0b900} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p1ec515c0} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p79fdf80} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p1413f400} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p51fcc40} fill="var(--fill-0, white)" />
                  <path d={svgPaths.p25e71300} fill="var(--fill-0, white)" />
                </g>
              </svg>
            </div>
          </div>
        </div>
        {/* Nav buttons */}
        <div className="flex items-center gap-3 md:gap-6">
          <button className="text-white text-[14px] md:text-[16px] font-['Rubik',sans-serif] opacity-80">לאזור האישי</button>
          <button className="text-white text-[14px] md:text-[16px] font-['Rubik',sans-serif] uppercase opacity-80">עברית</button>
        </div>
      </div>

      {/* ── Page content — identical bg and structure to main page ─────── */}
      <div className="bg-[#F1F5FB] py-4 md:py-6">
        {/* Page header */}
        <div className="w-full max-w-[780px] mx-auto px-4 md:px-8 mb-4 md:mb-6">
          <div className="content-stretch flex gap-[16px] min-h-[84px] items-start w-full">
            <div className="flex-[1_0_0] min-h-[84px]">
              <p className="font-['Rubik',sans-serif] text-[18px] md:text-[20px] leading-[28px] md:leading-[32px] text-[#0c3058] text-right">
                פניות ושירות הציבור
              </p>
            </div>
            <div className="rounded-[8px] shrink-0 size-[50px] md:size-[60px] overflow-hidden">
              <img alt="" className="size-full object-cover" src={imgImage} />
            </div>
          </div>
        </div>

        {/* Main card — same classes as SmartNavigationCard */}
        <div className="w-full flex justify-center px-4 md:px-8">
          <div
            className="bg-white rounded-[16px] shadow-[0px_4px_16px_0px_rgba(6,77,173,0.13)] flex flex-col px-5 md:px-8 py-5 md:py-8 w-full max-w-[780px] min-w-[320px]"
            style={{ minHeight: "380px" }}
          >
            {/* Exact same UserQueryDisplay from main page */}
            <UserQueryDisplay searchQuery={question} onNewSearch={() => {}} />

            {/* Render the correct step based on actionType */}
            {(item.actionType === "generic" || item.actionType === "open-clarification") ? (
              <ClarificationStep onBack={() => {}} onSubmit={() => {}} />
            ) : item.actionType === "clarification-options" && parsedClarificationTopic ? (
              <PartialClarificationStep topic={parsedClarificationTopic} onSubmit={() => {}} />
            ) : (
              <ResultsStep
                detectedTopic={detectedTopic}
                showAdditionalTopics={showAdditional}
                setShowAdditionalTopics={setShowAdditional}
                onBack={() => {}}
                onAdditionalTopicClick={() => {}}
                additionalTopics={mappedAdditionalTopics.length > 0 ? mappedAdditionalTopics : undefined}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
