import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router";
import type { Route } from "./+types/essay.review.$essayId";
import { Button } from "~/components/ui/button/button";
import { Card } from "~/components/ui/card/card";
import { Badge } from "~/components/ui/badge/badge";
import { 
  BookOpen, 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  List, 
  Languages, 
  Target, 
  Sparkles,
  ChevronDown,
  Loader2,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { useAuth } from "~/hooks/use-auth";
import { supabaseClient } from "~/lib/supabase.client";
import styles from "./essay.review.$essayId.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Essay Review - Buku Saku" }, { name: "description", content: "AI-powered band analysis" }];
}

interface GeminiAnalysis {
  band_overall: number;
  task_response: number;
  coherence_cohesion: number;
  lexical_resource: number;
  grammar: number;
  key_issues: string[];
  improvement_tips: string[];
}

interface AnalysisState {
  loading: boolean;
  error: string | null;
  data: GeminiAnalysis | null;
}

interface EssayContent {
  topicId?: string;
  question: string;
  essayType: string;
  introduction: string;
  body1: string;
  body2: string;
  conclusion: string;
}

export default function EssayReview() {
  const { essayId } = useParams();
  const { user, isLoading: authLoading } = useAuth();
  const [essayData, setEssayData] = useState<EssayContent | null>(null);
  const [isCloudEssay, setIsCloudEssay] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [analysis, setAnalysis] = useState<AnalysisState>({
    loading: false,
    error: null,
    data: null,
  });
  const [showBandAnalysis, setShowBandAnalysis] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [showStructure, setShowStructure] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [viewMode, setViewMode] = useState<'paragraph' | 'line'>('paragraph');
  const analysisSavedRef = useRef(false);

  // Load essay data
  useEffect(() => {
    async function loadEssay() {
      setIsLoading(true);

      // Check if this is a cloud essay (UUID format)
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
              analysis_result,
              overall_band,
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
            setIsCloudEssay(true);

            // Parse essay content back to sections
            const paragraphs = cloudEssay.essay_content?.split("\n\n") || [];

            const data: EssayContent = {
              topicId: (cloudEssay.topics as any)?.id || cloudEssay.topic_id,
              question: (cloudEssay.topics as any)?.question || "Essay",
              essayType: (cloudEssay.topics as any)?.question_type || "",
              introduction: paragraphs[0] || "",
              body1: paragraphs[1] || "",
              body2: paragraphs[2] || "",
              conclusion: paragraphs[3] || "",
            };

            setEssayData(data);

            // If already analyzed, use cached result
            if (cloudEssay.analysis_result && cloudEssay.overall_band) {
              const cachedAnalysis = cloudEssay.analysis_result as GeminiAnalysis;
              setAnalysis({
                loading: false,
                error: null,
                data: cachedAnalysis,
              });
              analysisSavedRef.current = true;
            }
          }
        } catch (error) {
          console.error("Error loading cloud essay:", error);
        }
      } else {
        // Load from localStorage
        const stored = localStorage.getItem(essayId || "");
        if (stored) {
          const data = JSON.parse(stored);
          setEssayData({
            topicId: data.topicId,
            question: data.question,
            essayType: data.essayType,
            introduction: data.introduction || "",
            body1: data.body1 || "",
            body2: data.body2 || "",
            conclusion: data.conclusion || "",
          });
          setIsCloudEssay(false);
        }
      }

      setIsLoading(false);
    }

    if (!authLoading) {
      loadEssay();
    }
  }, [essayId, user, authLoading]);

  // Fetch analysis if not cached
  useEffect(() => {
    if (!essayData || analysis.data || analysis.loading) return;

    const currentEssayData = essayData;

    async function fetchAnalysis() {
      setAnalysis({ loading: true, error: null, data: null });

      const fullEssay = [
        currentEssayData.introduction,
        currentEssayData.body1,
        currentEssayData.body2,
        currentEssayData.conclusion,
      ].filter(Boolean).join('\n\n');

      try {
        const response = await fetch('/api/analyze-essay', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            essay: fullEssay,
            essayType: currentEssayData.essayType || 'Agree-Disagree',
            topic: currentEssayData.question || 'IELTS Writing Task 2',
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Analysis failed');
        }

        setAnalysis({
          loading: false,
          error: null,
          data: result.analysis,
        });

        analysisSavedRef.current = false;
      } catch (error) {
        console.error('Analysis error:', error);
        setAnalysis({
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to analyze essay',
          data: null,
        });
      }
    }

    fetchAnalysis();
  }, [essayData, analysis.data, analysis.loading]);

  // Save analysis result to Supabase (cloud essays)
  useEffect(() => {
    async function saveAnalysisToCloud() {
      if (!user || !analysis.data || analysisSavedRef.current) return;
      if (!isCloudEssay || !essayId) return;

      try {
        const analysisResult = {
          band_overall: analysis.data.band_overall,
          task_response: analysis.data.task_response,
          coherence_cohesion: analysis.data.coherence_cohesion,
          lexical_resource: analysis.data.lexical_resource,
          grammar: analysis.data.grammar,
          key_issues: analysis.data.key_issues,
          improvement_tips: analysis.data.improvement_tips,
        };

        await supabaseClient
          .from("user_essays")
          .update({
            analysis_result: analysisResult,
            overall_band: analysis.data.band_overall,
            status: "analyzed",
            analyzed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", essayId)
          .eq("user_id", user.id);

        analysisSavedRef.current = true;
      } catch (error) {
        console.error("Error saving analysis to cloud:", error);
      }
    }

    saveAnalysisToCloud();
  }, [user, analysis.data, isCloudEssay, essayId]);

  const handleRetry = () => {
    if (essayData) {
      setAnalysis({ loading: true, error: null, data: null });
      analysisSavedRef.current = false;
      // Trigger re-fetch
      setEssayData({ ...essayData });
    }
  };

  if (isLoading || authLoading) {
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

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span className={styles.logoText}>Buku Saku</span>
          </Link>
          <Link to="/my-essays">
            <Button variant="outline">
              <ArrowLeft className={styles.backIcon} />
              Back to My Essays
            </Button>
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <Card className={styles.topCard}>
          <div className={styles.topHeader}>
            <div>
              <h1 className={styles.title}>Essay Review</h1>
              <p className={styles.subtitle}>{essayData.question}</p>
            </div>
            <div className={styles.headerBadges}>
              <Badge variant="outline">{essayData.essayType || 'Writing Task 2'}</Badge>
              {analysis.data && (
                <Badge className={styles[`band${Math.floor(analysis.data.band_overall)}`]}>
                  Overall Band {analysis.data.band_overall}
                </Badge>
              )}
            </div>
          </div>

          <div className={styles.controls}>
            <Button
              variant={viewMode === 'paragraph' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('paragraph')}
            >
              <List className={styles.icon} />
              Paragraph
            </Button>
            <Button
              variant={viewMode === 'line' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('line')}
            >
              <Languages className={styles.icon} />
              Line-by-Line
            </Button>
            <div className={styles.divider} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPins(!showPins)}
            >
              {showPins ? <Eye className={styles.icon} /> : <EyeOff className={styles.icon} />}
              POS Pins
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowStructure(!showStructure)}
            >
              Structure
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAnswers(!showAnswers)}
            >
              Answer Keys
            </Button>
            <div className={styles.divider} />
            <Button
              variant={showBandAnalysis ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowBandAnalysis(!showBandAnalysis)}
            >
              <Target className={styles.icon} />
              Band Analysis
            </Button>
          </div>
        </Card>

        {showBandAnalysis && (
          <Card className={styles.bandDashboard}>
            <div className={styles.dashboardHeader}>
              <div className={styles.dashboardTitle}>
                <Sparkles className={styles.sparkleIcon} />
                <h2>AI Band Analysis</h2>
                <Badge variant="outline" className={styles.geminiTag}>Powered by Gemini</Badge>
              </div>
              {analysis.data && (
                <div className={styles.overallBandDisplay}>
                  <span className={styles.overallLabel}>Overall Band</span>
                  <span className={styles[`overallScore${Math.floor(analysis.data.band_overall)}`]}>
                    {analysis.data.band_overall}
                  </span>
                </div>
              )}
            </div>

            {analysis.loading && (
              <div className={styles.loadingState}>
                <Loader2 className={styles.loadingSpinner} />
                <p>AI sedang menganalisis essay Anda...</p>
                <span className={styles.loadingHint}>Biasanya memakan waktu 5-10 detik</span>
              </div>
            )}

            {analysis.error && (
              <div className={styles.errorState}>
                <AlertCircle className={styles.errorIcon} />
                <p className={styles.errorMessage}>{analysis.error}</p>
                <Button variant="outline" size="sm" onClick={handleRetry}>
                  <RefreshCw className={styles.icon} />
                  Coba Lagi
                </Button>
              </div>
            )}

            {analysis.data && (
              <>
                <div className={styles.criteriaGrid}>
                  <BandCriteriaCard
                    title="Task Response"
                    band={analysis.data.task_response}
                    description="Seberapa baik essay menjawab pertanyaan"
                  />
                  <BandCriteriaCard
                    title="Coherence & Cohesion"
                    band={analysis.data.coherence_cohesion}
                    description="Logika alur, paragraf, dan kata penghubung"
                  />
                  <BandCriteriaCard
                    title="Lexical Resource"
                    band={analysis.data.lexical_resource}
                    description="Variasi dan ketepatan kosakata"
                  />
                  <BandCriteriaCard
                    title="Grammatical Range & Accuracy"
                    band={analysis.data.grammar}
                    description="Struktur kalimat dan akurasi grammar"
                  />
                </div>

                {analysis.data.key_issues.length > 0 && (
                  <div className={styles.issuesSection}>
                    <h3 className={styles.sectionSubtitle}>Masalah Utama</h3>
                    <ul className={styles.issuesList}>
                      {analysis.data.key_issues.map((issue, idx) => (
                        <li key={idx} className={styles.issueItem}>
                          <AlertCircle className={styles.issueIcon} />
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.data.improvement_tips.length > 0 && (
                  <div className={styles.tipsSection}>
                    <h3 className={styles.sectionSubtitle}>Tips Peningkatan</h3>
                    <ul className={styles.tipsList}>
                      {analysis.data.improvement_tips.map((tip, idx) => (
                        <li key={idx} className={styles.tipItem}>
                          <Sparkles className={styles.tipIcon} />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </Card>
        )}

        <Card className={styles.essayDisplay}>
          <h3 className={styles.sectionTitle}>Your Essay</h3>
          
          {essayData.introduction && (
            <div className={styles.essaySection}>
              <h4 className={styles.sectionLabel}>Introduction</h4>
              <p className={styles.essayText}>{essayData.introduction}</p>
            </div>
          )}

          {essayData.body1 && (
            <div className={styles.essaySection}>
              <h4 className={styles.sectionLabel}>Body Paragraph 1</h4>
              <p className={styles.essayText}>{essayData.body1}</p>
            </div>
          )}

          {essayData.body2 && (
            <div className={styles.essaySection}>
              <h4 className={styles.sectionLabel}>Body Paragraph 2</h4>
              <p className={styles.essayText}>{essayData.body2}</p>
            </div>
          )}

          {essayData.conclusion && (
            <div className={styles.essaySection}>
              <h4 className={styles.sectionLabel}>Conclusion</h4>
              <p className={styles.essayText}>{essayData.conclusion}</p>
            </div>
          )}
        </Card>

        <InsightCard essayType={essayData.essayType} />
      </main>
    </div>
  );
}

function BandCriteriaCard({
  title,
  band,
  description,
}: {
  title: string;
  band: number;
  description: string;
}) {
  const bandClass = `band${Math.floor(band)}`;

  return (
    <div className={styles.criteriaCard}>
      <div className={styles.criteriaHeader}>
        <h3 className={styles.criteriaTitle}>{title}</h3>
        <span className={`${styles.criteriaBand} ${styles[bandClass]}`}>
          {band}
        </span>
      </div>
      <p className={styles.criteriaDescription}>{description}</p>
    </div>
  );
}

function InsightCard({ essayType }: { essayType: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className={styles.insightCard}>
      <button
        className={styles.insightHeader}
        onClick={() => setExpanded(!expanded)}
      >
        <h3>Essay Structure Insight</h3>
        <ChevronDown
          className={`${styles.chevron} ${expanded ? styles.chevronExpanded : ''}`}
        />
      </button>
      {expanded && (
        <div className={styles.insightContent}>
          <div className={styles.insightTag}>
            <Badge variant="outline">{essayType}</Badge>
          </div>
          <p className={styles.insightText}>
            For {essayType} essays, ensure your thesis is explicit in the introduction,
            Body 1 develops your main argument with A→B logic, Body 2 provides counter-perspective
            or extension, and conclusion reinforces your position without introducing new ideas.
          </p>
        </div>
      )}
    </Card>
  );
}
