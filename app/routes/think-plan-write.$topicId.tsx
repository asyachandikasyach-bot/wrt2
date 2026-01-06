import { useState, useMemo } from "react";
import { useNavigate, Link, useLoaderData } from "react-router";
import type { Route } from "./+types/think-plan-write.$topicId";
import { Button } from "~/components/ui/button/button";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card/card";
import { Textarea } from "~/components/ui/textarea/textarea";
import { Badge } from "~/components/ui/badge/badge";
import { BookOpen, Search, Target, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "~/hooks/use-auth";
import { UserMenu } from "~/components/auth/user-menu";
import { GoogleSignInButton } from "~/components/auth/google-sign-in-button";
import { supabaseClient } from "~/lib/supabase.client";
import { getTopicById } from "~/services/topics.server";
import { ESSAY_TYPES } from "~/data/essay-types";
import styles from "./think-plan-write.$topicId.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Think & Plan - Buku Saku" }, { name: "description", content: "Analyze and plan your essay" }];
}

export async function loader({ params }: Route.LoaderArgs) {
  const topic = await getTopicById(params.topicId);
  return { topic };
}

type Phase = "unpack" | "plan";

export default function ThinkPlanWrite({ loaderData }: Route.ComponentProps) {
  const { topic } = loaderData;
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();

  const [phase, setPhase] = useState<Phase>("unpack");
  const [isCreating, setIsCreating] = useState(false);

  // FASE 0 State - Question Unpacking
  const [unpackFirst, setUnpackFirst] = useState("");
  const [unpackSecond, setUnpackSecond] = useState("");
  const [coreConflict, setCoreConflict] = useState("");
  const [coreA, setCoreA] = useState("");
  const [coreB, setCoreB] = useState("");

  if (!topic) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <h1>Topic not found</h1>
          <Link to="/topics">
            <Button>Back to Topics</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Auto-detect essay type based on question_type from database
  const detectedEssayType = useMemo(() => {
    const questionType = topic.question_type?.toLowerCase() || "";
    if (questionType.includes("agree") || questionType.includes("opinion")) {
      return ESSAY_TYPES.find((t) => t.id === "opinion");
    }
    if (questionType.includes("positive") || questionType.includes("negative")) {
      return ESSAY_TYPES.find((t) => t.id === "positive-negative");
    }
    if (questionType.includes("advantage") || questionType.includes("outweigh")) {
      return ESSAY_TYPES.find((t) => t.id === "outweigh");
    }
    if (questionType.includes("discuss") || questionType.includes("both views")) {
      return ESSAY_TYPES.find((t) => t.id === "discussion");
    }
    if (questionType.includes("problem") || questionType.includes("solution")) {
      return ESSAY_TYPES.find((t) => t.id === "problem-solution");
    }
    if (questionType.includes("two-part") || questionType.includes("why") || questionType.includes("what")) {
      return ESSAY_TYPES.find((t) => t.id === "two-part");
    }
    return ESSAY_TYPES.find((t) => t.id === "opinion");
  }, [topic.question_type]);

  const canProceedToPlan = coreA.length >= 10 && coreB.length >= 10;

  const handleContinueToWrite = async () => {
    if (!canProceedToPlan || isCreating) return;

    setIsCreating(true);

    const essayPlanData = {
      topicId: topic.id,
      question: topic.question,
      essayType: detectedEssayType?.id,
      coreConflict,
      coreA,
      coreB,
      unpackFirst,
      unpackSecond,
      createdAt: new Date().toISOString(),
    };

    try {
      if (user) {
        // User logged in -> save to Supabase
        const { data: newEssay, error } = await supabaseClient
          .from("user_essays")
          .insert({
            user_id: user.id,
            topic_id: topic.id,
            essay_content: "",
            word_count: 0,
            status: "draft",
            planning_data: essayPlanData,
          })
          .select("id")
          .single();

        if (error) throw error;

        navigate(`/essay/write/${newEssay.id}`);
      } else {
        // User not logged in -> save to localStorage
        const essayId = `essay-${Date.now()}`;
        localStorage.setItem(essayId, JSON.stringify(essayPlanData));
        navigate(`/essay/write/${essayId}`);
      }
    } catch (error) {
      console.error("Error creating essay:", error);
      // Fallback to localStorage if cloud save fails
      const essayId = `essay-${Date.now()}`;
      localStorage.setItem(essayId, JSON.stringify(essayPlanData));
      navigate(`/essay/write/${essayId}`);
    } finally {
      setIsCreating(false);
    }
  };

  const coreComplete = coreA.length >= 10 && coreB.length >= 10;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span className={styles.logoText}>Buku Saku</span>
          </Link>
          <div className={styles.phaseIndicator}>
            <Badge variant={phase === "unpack" ? "default" : "secondary"}>FASE 0: UNPACK</Badge>
            <ArrowRight className={styles.arrow} />
            <Badge variant={phase === "plan" ? "default" : "secondary"}>FASE 1: PLAN</Badge>
          </div>
          <div className={styles.headerActions}>
            {!authLoading && (user ? <UserMenu /> : <GoogleSignInButton />)}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* SECTION 0.1 - Essay Question (Read-only) */}
        <div className={styles.questionCard}>
          <h2 className={styles.questionLabel}>Essay Question</h2>
          <p className={styles.questionText}>{topic.question}</p>
          <p className={styles.questionHint}>Baca soal perlahan. Jangan mencari ide dulu.</p>
        </div>

        {/* SECTION 0.2 - System Context (Auto-detected) */}
        <Card className={styles.systemContext}>
          <CardContent className={styles.systemContextContent}>
            <div className={styles.contextGrid}>
              <div className={styles.contextItem}>
                <span className={styles.contextLabel}>Topic Area</span>
                <Badge variant="secondary">{topic.category}</Badge>
              </div>
              <div className={styles.contextItem}>
                <span className={styles.contextLabel}>Question Type</span>
                <Badge>{detectedEssayType?.name}</Badge>
              </div>
              <div className={styles.contextItem}>
                <span className={styles.contextLabel}>Thinking Group</span>
                <Badge variant="outline">
                  {detectedEssayType?.roleIcon} {detectedEssayType?.thinkingGroup} ({detectedEssayType?.role})
                </Badge>
              </div>
            </div>
            <p className={styles.contextHint}>Informasi ini ditentukan sistem. Anda tidak perlu memilih apa pun.</p>
          </CardContent>
        </Card>

        {phase === "unpack" && detectedEssayType && (
          <div className={styles.phaseContent}>
            <div className={styles.phaseHeader}>
              <Search className={styles.phaseIcon} />
              <div>
                <h1 className={styles.phaseTitle}>FASE 0: Question Unpacking</h1>
                <p className={styles.phaseSubtitle}>
                  Pahami soal dengan benar, lalu tentukan CORE A & CORE B yang berlaku untuk seluruh essay
                </p>
              </div>
            </div>

            {/* SECTION 0.3 - Sentence Unpacking (berbeda per tipe) */}
            <Card className={styles.section}>
              <CardHeader>
                <CardTitle>Bedah Kalimat Soal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.unpackingInputs}>
                  <div className={styles.inputGroup}>
                    <label className={styles.label}>
                      <span className={styles.labelNumber}>1</span>
                      {detectedEssayType.unpackingLabels.first}
                    </label>
                    <Textarea
                      value={unpackFirst}
                      onChange={(e) => setUnpackFirst(e.target.value)}
                      placeholder="Tulis bagian pertama dari soal di sini..."
                      className={styles.textarea}
                      rows={2}
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.label}>
                      <span className={styles.labelNumber}>2</span>
                      {detectedEssayType.unpackingLabels.second}
                    </label>
                    <Textarea
                      value={unpackSecond}
                      onChange={(e) => setUnpackSecond(e.target.value)}
                      placeholder="Tulis bagian kedua dari soal di sini..."
                      className={styles.textarea}
                      rows={2}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SECTION 0.4 - Core Conflict (Optional) */}
            <Card className={styles.section}>
              <CardHeader>
                <CardTitle>
                  Core Conflict <span className={styles.optional}>(Opsional)</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={styles.guidance}>Cari SATU konflik inti. Bukan daftar ide.</p>
                <Textarea
                  value={coreConflict}
                  onChange={(e) => setCoreConflict(e.target.value)}
                  placeholder="Contoh: Konflik antara efisiensi teknologi vs kehilangan interaksi manusia"
                  className={styles.textarea}
                  rows={2}
                />
              </CardContent>
            </Card>

            {/* SECTION 0.5 - Essay Core (WAJIB) */}
            <Card className={styles.section}>
              <CardHeader>
                <CardTitle className={styles.coreTitleRow}>
                  <span>Essay Core</span>
                  <span className={styles.required}>WAJIB</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.coreAlert}>
                  <AlertCircle className={styles.alertIcon} />
                  <span>CORE A & CORE B berlaku untuk seluruh essay (intro–body–conclusion).</span>
                </div>

                <div className={styles.coreInputs}>
                  <div className={styles.coreInputGroup}>
                    <div className={styles.coreLabel}>
                      <span className={styles.coreBadge}>A</span>
                      <span className={styles.coreLabelText}>{detectedEssayType.coreALabel}</span>
                    </div>
                    <p className={styles.coreHelper}>{detectedEssayType.coreAHelper}</p>
                    <Textarea
                      value={coreA}
                      onChange={(e) => setCoreA(e.target.value)}
                      placeholder="Noun phrase (min 10 karakter)"
                      className={styles.textarea}
                      rows={2}
                    />
                    <div className={styles.charCount}>
                      {coreA.length} karakter {coreA.length >= 10 && <CheckCircle2 className={styles.checkIcon} />}
                    </div>
                  </div>

                  <div className={styles.coreInputGroup}>
                    <div className={styles.coreLabel}>
                      <span className={styles.coreBadge}>B</span>
                      <span className={styles.coreLabelText}>{detectedEssayType.coreBLabel}</span>
                    </div>
                    <p className={styles.coreHelper}>{detectedEssayType.coreBHelper}</p>
                    <Textarea
                      value={coreB}
                      onChange={(e) => setCoreB(e.target.value)}
                      placeholder="Noun phrase (min 10 karakter)"
                      className={styles.textarea}
                      rows={2}
                    />
                    <div className={styles.charCount}>
                      {coreB.length} karakter {coreB.length >= 10 && <CheckCircle2 className={styles.checkIcon} />}
                    </div>
                  </div>
                </div>

                {/* Final Check */}
                {coreComplete && (
                  <div className={styles.finalCheck}>
                    <CheckCircle2 className={styles.finalCheckIcon} />
                    <div>
                      <div className={styles.finalCheckTitle}>FASE 0 selesai</div>
                      <div className={styles.finalCheckText}>
                        Anda bisa menjelaskan <strong>"{coreA}"</strong> memengaruhi <strong>"{coreB}"</strong>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className={styles.actions}>
              <Button size="lg" onClick={() => setPhase("plan")} disabled={!canProceedToPlan} className={styles.continueButton}>
                Continue to Plan
                <ArrowRight className={styles.buttonIcon} />
              </Button>
            </div>
          </div>
        )}

        {phase === "plan" && detectedEssayType && (
          <div className={styles.phaseContent}>
            <div className={styles.phaseHeader}>
              <Target className={styles.phaseIcon} />
              <div>
                <h1 className={styles.phaseTitle}>FASE 1: Plan (PEEL Structure)</h1>
                <p className={styles.phaseSubtitle}>Review struktur essay Anda sebelum mulai menulis</p>
              </div>
            </div>

            {/* Core Summary */}
            <Card className={styles.coreSummary}>
              <CardContent className={styles.coreSummaryContent}>
                <div className={styles.coreFormula}>
                  <span className={styles.coreBadge}>A</span>
                  <span className={styles.coreValue}>{coreA}</span>
                  <span className={styles.coreArrow}>→</span>
                  <span className={styles.coreBadge}>B</span>
                  <span className={styles.coreValue}>{coreB}</span>
                </div>
                <p className={styles.coreFormulaHint}>Formula ini akan digunakan di seluruh essay</p>
              </CardContent>
            </Card>

            <Card className={styles.section}>
              <CardHeader>
                <CardTitle>Introduction Structure (K1-K2-K3)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.structureItem}>
                  <div className={styles.structureLabel}>K1 - General Statement</div>
                  <div className={styles.structureDesc}>Nominalization: topik besar → abstract noun phrase</div>
                </div>
                <div className={styles.structureItem}>
                  <div className={styles.structureLabel}>K2 - Issue Framing</div>
                  <div className={styles.structureDesc}>Balanced reporting: kedua sisi A & B tanpa opini</div>
                </div>
                <div className={styles.structureItem}>
                  <div className={styles.structureLabel}>K3 - Thesis Statement</div>
                  <div className={styles.structureDesc}>{detectedEssayType.introK3Formula}</div>
                </div>
              </CardContent>
            </Card>

            <Card className={styles.section}>
              <CardHeader>
                <CardTitle>Body Paragraph 1 (PEEL)</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={styles.bodyGuidance}>{detectedEssayType.bodyRelation.split("|")[0]}</p>
                <div className={styles.peelStructure}>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>P - Point</div>
                    <div className={styles.peelDesc}>Nyatakan A → B (1 kalimat = 1 ide)</div>
                  </div>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>E - Explain</div>
                    <div className={styles.peelDesc}>Jelaskan mekanisme (WHY/HOW)</div>
                  </div>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>E - Example</div>
                    <div className={styles.peelDesc}>Contoh nyata: WHO + ACTION → RESULT</div>
                  </div>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>L - Link</div>
                    <div className={styles.peelDesc}>Makna netral (tidak evaluasi)</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={styles.section}>
              <CardHeader>
                <CardTitle>Body Paragraph 2 (PEEL)</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={styles.bodyGuidance}>{detectedEssayType.bodyRelation.split("|")[1]}</p>
                <div className={styles.peelStructure}>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>P - Point</div>
                    <div className={styles.peelDesc}>Nyatakan A → B (berbeda dari Body 1)</div>
                  </div>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>E - Explain</div>
                    <div className={styles.peelDesc}>Jelaskan mekanisme</div>
                  </div>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>E - Example</div>
                    <div className={styles.peelDesc}>Contoh nyata</div>
                  </div>
                  <div className={styles.peelItem}>
                    <div className={styles.peelLabel}>L - Link</div>
                    <div className={styles.peelDesc}>Makna netral</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={styles.section}>
              <CardHeader>
                <CardTitle>Conclusion Structure (K1-K2)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.structureItem}>
                  <div className={styles.structureLabel}>K1 - Summary Netral</div>
                  <div className={styles.structureDesc}>Rujuk A dan B tanpa evaluasi</div>
                </div>
                <div className={styles.structureItem}>
                  <div className={styles.structureLabel}>K2 - Position Lock</div>
                  <div className={styles.structureDesc}>{detectedEssayType.conclusionK2Formula}</div>
                </div>
              </CardContent>
            </Card>

            <div className={styles.actions}>
              <Button variant="outline" onClick={() => setPhase("unpack")}>
                Back to Unpack
              </Button>
              <Button
                size="lg"
                onClick={handleContinueToWrite}
                disabled={!canProceedToPlan || isCreating}
                className={styles.continueButton}
              >
                {isCreating ? "Creating..." : "Continue to Write"}
                {!isCreating && <ArrowRight className={styles.buttonIcon} />}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
