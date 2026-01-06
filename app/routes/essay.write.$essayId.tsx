import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router";
import type { Route } from "./+types/essay.write.$essayId";
import { Button } from "~/components/ui/button/button";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card/card";
import { Textarea } from "~/components/ui/textarea/textarea";
import { Badge } from "~/components/ui/badge/badge";
import { BookOpen, ArrowRight, Check, Cloud, CloudOff, Clock, Play, Pause, RotateCcw } from "lucide-react";
import { useAuth } from "~/hooks/use-auth";
import { UserMenu } from "~/components/auth/user-menu";
import { GoogleSignInButton } from "~/components/auth/google-sign-in-button";
import { supabaseClient } from "~/lib/supabase.client";
import styles from "./essay.write.$essayId.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Write Essay - Buku Saku" },
    { name: "description", content: "Write your essay section by section" },
  ];
}

type Section = "introduction" | "body1" | "body2" | "conclusion";

interface EssayData {
  topicId: string;
  question: string;
  essayType: string;
  coreConflict: string;
  coreA: string;
  coreB: string;
  introduction?: string;
  body1?: string;
  body2?: string;
  conclusion?: string;
  currentSection?: Section;
  completed?: boolean;
}

interface CloudEssay {
  id: string;
  topic_id: string;
  essay_content: string;
  status: string;
  planning_data: EssayData | null;
  topics: {
    id: string;
    question: string;
    question_type: string;
  } | null;
}

export default function EssayWrite() {
  const { essayId } = useParams();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  
  const [essayData, setEssayData] = useState<EssayData | null>(null);
  const [currentSection, setCurrentSection] = useState<Section>("introduction");
  const [introduction, setIntroduction] = useState("");
  const [body1, setBody1] = useState("");
  const [body2, setBody2] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [isLoadingEssay, setIsLoadingEssay] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isCloudEssay, setIsCloudEssay] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  // Timer state (40 minutes = 2400 seconds)
  const TOTAL_TIME = 40 * 60;
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_TIME);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning && timeRemaining > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isTimerRunning, timeRemaining]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Get timer color based on remaining time
  const getTimerColor = () => {
    if (timeRemaining <= 300) return "danger"; // Last 5 minutes
    if (timeRemaining <= 600) return "warning"; // Last 10 minutes
    return "normal";
  };

  const toggleTimer = () => {
    if (!timerStarted) {
      setTimerStarted(true);
    }
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeRemaining(TOTAL_TIME);
    setTimerStarted(false);
  };

  // Load essay data
  useEffect(() => {
    async function loadEssay() {
      setIsLoadingEssay(true);

      // Check if this is a cloud essay (UUID format) or local essay
      const isUUID = essayId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(essayId);

      if (isUUID && user) {
        // Load from Supabase
        try {
          const { data: cloudEssay, error } = await supabaseClient
            .from("user_essays")
            .select(`
              id,
              topic_id,
              essay_content,
              status,
              planning_data,
              topics (
                id,
                question,
                question_type
              )
            `)
            .eq("id", essayId)
            .eq("user_id", user.id)
            .maybeSingle();

          if (!error && cloudEssay) {
            const essay = cloudEssay as unknown as CloudEssay;
            setIsCloudEssay(true);
            setIsCompleted(essay.status === "submitted" || essay.status === "analyzed");

            // Parse essay content back to sections
            const paragraphs = essay.essay_content?.split("\n\n") || [];
            const intro = paragraphs[0] || "";
            const b1 = paragraphs[1] || "";
            const b2 = paragraphs[2] || "";
            const concl = paragraphs[3] || "";

            const planData = essay.planning_data;
            const data: EssayData = {
              topicId: essay.topics?.id || essay.topic_id,
              question: essay.topics?.question || "Essay",
              essayType: essay.topics?.question_type || "",
              coreConflict: planData?.coreConflict || "",
              coreA: planData?.coreA || "",
              coreB: planData?.coreB || "",
              introduction: intro,
              body1: b1,
              body2: b2,
              conclusion: concl,
              completed: essay.status === "submitted" || essay.status === "analyzed",
            };

            setEssayData(data);
            setIntroduction(intro);
            setBody1(b1);
            setBody2(b2);
            setConclusion(concl);

            // Determine current section based on content
            if (!intro) setCurrentSection("introduction");
            else if (!b1) setCurrentSection("body1");
            else if (!b2) setCurrentSection("body2");
            else setCurrentSection("conclusion");
          }
        } catch (error) {
          console.error("Error loading cloud essay:", error);
        }
      } else {
        // Load from localStorage
        const stored = localStorage.getItem(essayId || "");
        if (stored) {
          const data = JSON.parse(stored) as EssayData;
          setEssayData(data);
          setIntroduction(data.introduction || "");
          setBody1(data.body1 || "");
          setBody2(data.body2 || "");
          setConclusion(data.conclusion || "");
          setCurrentSection(data.currentSection || "introduction");
          setIsCompleted(data.completed || false);
          setIsCloudEssay(false);
        }
      }

      setIsLoadingEssay(false);
    }

    if (!authLoading) {
      loadEssay();
    }
  }, [essayId, user, authLoading]);

  // Auto-save function for cloud essays
  const saveToCloud = useCallback(async () => {
    if (!user || !essayId || !isCloudEssay) return;

    setIsSaving(true);
    try {
      const fullEssay = [introduction, body1, body2, conclusion].filter(Boolean).join("\n\n");
      const wordCount = fullEssay.split(/\s+/).filter(Boolean).length;

      await supabaseClient
        .from("user_essays")
        .update({
          essay_content: fullEssay,
          word_count: wordCount,
          updated_at: new Date().toISOString(),
        })
        .eq("id", essayId)
        .eq("user_id", user.id);

      setLastSaved(new Date());
    } catch (error) {
      console.error("Error saving to cloud:", error);
    } finally {
      setIsSaving(false);
    }
  }, [user, essayId, isCloudEssay, introduction, body1, body2, conclusion]);

  // Save to localStorage for non-logged in users
  const saveToLocal = useCallback(() => {
    if (essayData && essayId && !isCloudEssay) {
      const updated = {
        ...essayData,
        introduction,
        body1,
        body2,
        conclusion,
        currentSection,
      };
      localStorage.setItem(essayId, JSON.stringify(updated));
      setEssayData(updated);
    }
  }, [essayData, essayId, isCloudEssay, introduction, body1, body2, conclusion, currentSection]);

  // Auto-save on content change (debounced)
  useEffect(() => {
    if (isCompleted) return;
    
    const timer = setTimeout(() => {
      if (isCloudEssay && user) {
        saveToCloud();
      } else {
        saveToLocal();
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [introduction, body1, body2, conclusion, isCloudEssay, user, saveToCloud, saveToLocal, isCompleted]);

  const handleContinue = (nextSection: Section) => {
    if (!isCloudEssay) {
      saveToLocal();
    }
    setCurrentSection(nextSection);
  };

  const handleComplete = async () => {
    if (!essayData || !essayId) return;

    const fullEssay = [introduction, body1, body2, conclusion].filter(Boolean).join("\n\n");
    const wordCount = fullEssay.split(/\s+/).filter(Boolean).length;

    if (isCloudEssay && user) {
      // Save to cloud
      try {
        await supabaseClient
          .from("user_essays")
          .update({
            essay_content: fullEssay,
            word_count: wordCount,
            status: "submitted",
            submitted_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", essayId)
          .eq("user_id", user.id);
      } catch (error) {
        console.error("Error completing essay:", error);
      }
    } else {
      // Save to localStorage
      const completed = {
        ...essayData,
        introduction,
        body1,
        body2,
        conclusion,
        completed: true,
        completedAt: new Date().toISOString(),
      };
      localStorage.setItem(essayId, JSON.stringify(completed));

      const allEssays = JSON.parse(localStorage.getItem("allEssays") || "[]");
      if (!allEssays.includes(essayId)) {
        allEssays.push(essayId);
        localStorage.setItem("allEssays", JSON.stringify(allEssays));
      }
    }

    navigate("/my-essays");
  };

  const getWordCount = () => {
    return [introduction, body1, body2, conclusion]
      .filter(Boolean)
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length;
  };

  if (isLoadingEssay || authLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p>Loading essay...</p>
      </div>
    );
  }

  if (!essayData) {
    return (
      <div className={styles.loadingContainer}>
        <p>Essay not found</p>
        <Link to="/my-essays">
          <Button>Go to My Essays</Button>
        </Link>
      </div>
    );
  }

  const sections: { id: Section; title: string; completed: boolean }[] = [
    { id: "introduction", title: "Introduction", completed: !!introduction },
    { id: "body1", title: "Body 1", completed: !!body1 },
    { id: "body2", title: "Body 2", completed: !!body2 },
    { id: "conclusion", title: "Conclusion", completed: !!conclusion },
  ];

  // Read-only view for completed essays
  if (isCompleted) {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <Link to="/" className={styles.logo}>
              <BookOpen className={styles.logoIcon} />
              <span className={styles.logoText}>Buku Saku</span>
            </Link>
            <div className={styles.headerMeta}>
              <Badge variant="default">Completed</Badge>
              <span className={styles.wordCountBadge}>{getWordCount()} words</span>
            </div>
            <div className={styles.headerActions}>
              {user ? <UserMenu /> : !authLoading && <GoogleSignInButton />}
            </div>
          </div>
        </header>

        <main className={styles.main}>
          <div className={styles.questionReminder}>
            <p className={styles.questionText}>{essayData.question}</p>
          </div>

          <Card className={styles.completedEssayCard}>
            <CardHeader>
              <CardTitle>Your Essay</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={styles.essayContent}>
                {introduction && (
                  <div className={styles.essaySection}>
                    <h4 className={styles.sectionLabel}>Introduction</h4>
                    <p className={styles.sectionText}>{introduction}</p>
                  </div>
                )}
                {body1 && (
                  <div className={styles.essaySection}>
                    <h4 className={styles.sectionLabel}>Body Paragraph 1</h4>
                    <p className={styles.sectionText}>{body1}</p>
                  </div>
                )}
                {body2 && (
                  <div className={styles.essaySection}>
                    <h4 className={styles.sectionLabel}>Body Paragraph 2</h4>
                    <p className={styles.sectionText}>{body2}</p>
                  </div>
                )}
                {conclusion && (
                  <div className={styles.essaySection}>
                    <h4 className={styles.sectionLabel}>Conclusion</h4>
                    <p className={styles.sectionText}>{conclusion}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className={styles.completedActions}>
            <Link to="/my-essays">
              <Button variant="outline">Back to My Essays</Button>
            </Link>
            <Link to={`/essay/review/${essayId}`}>
              <Button>View Review</Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span className={styles.logoText}>Buku Saku</span>
          </Link>
          <div className={styles.progress}>
            {sections.map((section, idx) => (
              <div key={section.id} className={styles.progressItem}>
                <div
                  className={`${styles.progressDot} ${
                    currentSection === section.id ? styles.active : section.completed ? styles.completed : ""
                  }`}
                >
                  {section.completed ? <Check className={styles.checkIcon} /> : idx + 1}
                </div>
                <span className={styles.progressLabel}>{section.title}</span>
              </div>
            ))}
          </div>
          <div className={styles.headerActions}>
            {/* Timer */}
            <div className={`${styles.timer} ${styles[getTimerColor()]}`}>
              <Clock className={styles.timerIcon} />
              <span className={styles.timerDisplay}>{formatTime(timeRemaining)}</span>
              <button
                type="button"
                className={styles.timerButton}
                onClick={toggleTimer}
                title={isTimerRunning ? "Pause timer" : "Start timer"}
              >
                {isTimerRunning ? <Pause className={styles.timerButtonIcon} /> : <Play className={styles.timerButtonIcon} />}
              </button>
              {timerStarted && (
                <button
                  type="button"
                  className={styles.timerButton}
                  onClick={resetTimer}
                  title="Reset timer"
                >
                  <RotateCcw className={styles.timerButtonIcon} />
                </button>
              )}
            </div>

            {isCloudEssay ? (
              <div className={styles.saveStatus}>
                {isSaving ? (
                  <>
                    <span className={styles.savingSpinner} />
                    <span>Saving...</span>
                  </>
                ) : lastSaved ? (
                  <>
                    <Cloud className={styles.cloudIcon} />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Cloud className={styles.cloudIcon} />
                    <span>Cloud</span>
                  </>
                )}
              </div>
            ) : (
              <div className={styles.saveStatus}>
                <CloudOff className={styles.cloudOffIcon} />
                <span>Local</span>
              </div>
            )}
            {user ? <UserMenu /> : !authLoading && <GoogleSignInButton />}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.questionReminder}>
          <p className={styles.questionText}>{essayData.question}</p>
        </div>

        {currentSection === "introduction" && (
          <div className={styles.sectionContent}>
            <Card>
              <CardHeader>
                <CardTitle>Introduction (K1-K2-K3)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.guidance}>
                  <div className={styles.guidanceItem}>
                    <strong>K1 - General Statement:</strong> Nominalization (topik → abstract noun phrase)
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>K2 - Issue Framing:</strong> Balanced reporting (kedua sisi tanpa opini)
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>K3 - Thesis:</strong> Janji logika essay Anda
                  </div>
                </div>
                <Textarea
                  value={introduction}
                  onChange={(e) => setIntroduction(e.target.value)}
                  placeholder="Write your introduction here..."
                  className={styles.editor}
                  rows={10}
                />
                <div className={styles.wordCount}>{introduction.split(/\s+/).filter(Boolean).length} words</div>
                <Button
                  size="lg"
                  onClick={() => handleContinue("body1")}
                  disabled={!introduction.trim()}
                  className={styles.continueButton}
                >
                  Continue to Body 1
                  <ArrowRight className={styles.buttonIcon} />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {currentSection === "body1" && (
          <div className={styles.sectionContent}>
            <Card>
              <CardHeader>
                <CardTitle>Body Paragraph 1 (PEEL)</CardTitle>
              </CardHeader>
              <CardContent>
                {essayData.coreA && essayData.coreB && (
                  <div className={styles.abReminder}>
                    <Badge>A</Badge> {essayData.coreA} → <Badge>B</Badge> {essayData.coreB}
                  </div>
                )}
                <div className={styles.guidance}>
                  <div className={styles.guidanceItem}>
                    <strong>P - Point:</strong> Nyatakan A → B (1 kalimat = 1 ide)
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>E - Explain:</strong> Jelaskan mekanisme (WHY/HOW)
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>E - Example:</strong> Contoh nyata (WHO + ACTION → RESULT)
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>L - Link:</strong> Makna netral (tidak evaluasi)
                  </div>
                </div>
                <Textarea
                  value={body1}
                  onChange={(e) => setBody1(e.target.value)}
                  placeholder="Write Body Paragraph 1 here..."
                  className={styles.editor}
                  rows={12}
                />
                <div className={styles.wordCount}>{body1.split(/\s+/).filter(Boolean).length} words</div>
                <div className={styles.actions}>
                  <Button variant="outline" onClick={() => setCurrentSection("introduction")}>
                    Back
                  </Button>
                  <Button
                    size="lg"
                    onClick={() => handleContinue("body2")}
                    disabled={!body1.trim()}
                    className={styles.continueButton}
                  >
                    Continue to Body 2
                    <ArrowRight className={styles.buttonIcon} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentSection === "body2" && (
          <div className={styles.sectionContent}>
            <Card>
              <CardHeader>
                <CardTitle>Body Paragraph 2 (PEEL)</CardTitle>
              </CardHeader>
              <CardContent>
                {essayData.coreA && essayData.coreB && (
                  <div className={styles.abReminder}>
                    <Badge>A</Badge> {essayData.coreA} → <Badge>B</Badge> {essayData.coreB}
                  </div>
                )}
                <div className={styles.guidance}>
                  <div className={styles.guidanceItem}>
                    <strong>P - Point:</strong> Nyatakan A → B (berbeda dari Body 1)
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>E - Explain:</strong> Jelaskan mekanisme
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>E - Example:</strong> Contoh nyata
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>L - Link:</strong> Makna netral
                  </div>
                </div>
                <Textarea
                  value={body2}
                  onChange={(e) => setBody2(e.target.value)}
                  placeholder="Write Body Paragraph 2 here..."
                  className={styles.editor}
                  rows={12}
                />
                <div className={styles.wordCount}>{body2.split(/\s+/).filter(Boolean).length} words</div>
                <div className={styles.actions}>
                  <Button variant="outline" onClick={() => setCurrentSection("body1")}>
                    Back
                  </Button>
                  <Button
                    size="lg"
                    onClick={() => handleContinue("conclusion")}
                    disabled={!body2.trim()}
                    className={styles.continueButton}
                  >
                    Continue to Conclusion
                    <ArrowRight className={styles.buttonIcon} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentSection === "conclusion" && (
          <div className={styles.sectionContent}>
            <Card>
              <CardHeader>
                <CardTitle>Conclusion (K1-K2)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.guidance}>
                  <div className={styles.guidanceItem}>
                    <strong>K1 - Summary Netral:</strong> Rujuk A dan B tanpa evaluasi
                  </div>
                  <div className={styles.guidanceItem}>
                    <strong>K2 - Position Lock:</strong> Perkuat posisi dari Introduction K3
                  </div>
                </div>
                <Textarea
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  placeholder="Write your conclusion here..."
                  className={styles.editor}
                  rows={8}
                />
                <div className={styles.wordCount}>{conclusion.split(/\s+/).filter(Boolean).length} words</div>
                <div className={styles.actions}>
                  <Button variant="outline" onClick={() => setCurrentSection("body2")}>
                    Back
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleComplete}
                    disabled={!conclusion.trim()}
                    className={styles.completeButton}
                  >
                    Complete Essay
                    <Check className={styles.buttonIcon} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
