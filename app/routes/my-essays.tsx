import { useState, useEffect } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/my-essays";
import { Button } from "~/components/ui/button/button";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card/card";
import { Badge } from "~/components/ui/badge/badge";
import { BookOpen, FileText, Eye, Edit, Trash2, Cloud, HardDrive } from "lucide-react";
import { useAuth } from "~/hooks/use-auth";
import { GoogleSignInButton } from "~/components/auth/google-sign-in-button";
import { UserMenu } from "~/components/auth/user-menu";
import { supabaseClient } from "~/lib/supabase.client";
import styles from "./my-essays.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "My Essays - Buku Saku" }, { name: "description", content: "Manage your essays" }];
}

interface StoredEssay {
  id: string;
  question: string;
  essayType: string;
  status: "draft" | "submitted" | "analyzed";
  createdAt: string;
  completedAt?: string;
  wordCount?: number;
  overallBand?: number;
  source: "local" | "cloud";
}

export default function MyEssays() {
  const { user, isLoading: authLoading } = useAuth();
  const [essays, setEssays] = useState<StoredEssay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadEssays() {
      setIsLoading(true);
      const loadedEssays: StoredEssay[] = [];

      if (user) {
        // User logged in -> Load from Supabase only
        try {
          const { data: cloudEssays, error } = await supabaseClient
            .from("user_essays")
            .select(`
              id,
              topic_id,
              essay_content,
              word_count,
              overall_band,
              status,
              created_at,
              submitted_at,
              analyzed_at,
              topics (
                question,
                question_type
              )
            `)
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

          if (!error && cloudEssays) {
            cloudEssays.forEach((essay: any) => {
              loadedEssays.push({
                id: essay.id,
                question: essay.topics?.question || "Custom Essay",
                essayType: essay.topics?.question_type || "Essay",
                status: essay.status || "draft",
                createdAt: essay.created_at,
                completedAt: essay.submitted_at || essay.analyzed_at,
                wordCount: essay.word_count,
                overallBand: essay.overall_band,
                source: "cloud",
              });
            });
          }
        } catch (error) {
          console.error("Error loading cloud essays:", error);
        }
      } else {
        // User not logged in -> Load from localStorage only
        const allEssayIds = JSON.parse(localStorage.getItem("allEssays") || "[]");
        allEssayIds.forEach((id: string) => {
          const data = localStorage.getItem(id);
          if (data) {
            const parsed = JSON.parse(data);
            const fullEssay = [
              parsed.introduction || "",
              parsed.body1 || "",
              parsed.body2 || "",
              parsed.conclusion || "",
            ].filter(Boolean).join(" ");
            const wordCount = fullEssay.split(/\s+/).filter(Boolean).length;

            loadedEssays.push({
              id,
              question: parsed.question,
              essayType: parsed.essayType,
              status: parsed.completed ? "submitted" : "draft",
              createdAt: parsed.createdAt,
              completedAt: parsed.completedAt,
              wordCount: wordCount || undefined,
              source: "local",
            });
          }
        });
      }

      loadedEssays.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setEssays(loadedEssays);
      setIsLoading(false);
    }

    if (!authLoading) {
      loadEssays();
    }
  }, [user, authLoading]);

  const handleDelete = async (essay: StoredEssay) => {
    if (!confirm("Are you sure you want to delete this essay?")) return;

    if (essay.source === "cloud" && user) {
      const { error } = await supabaseClient
        .from("user_essays")
        .delete()
        .eq("id", essay.id)
        .eq("user_id", user.id);

      if (error) {
        console.error("Error deleting essay:", error);
        return;
      }
    } else {
      localStorage.removeItem(essay.id);
      const allEssayIds = JSON.parse(localStorage.getItem("allEssays") || "[]");
      const updatedIds = allEssayIds.filter((id: string) => id !== essay.id);
      localStorage.setItem("allEssays", JSON.stringify(updatedIds));
    }

    setEssays(essays.filter((e) => e.id !== essay.id));
  };

  const getStatusBadge = (status: StoredEssay["status"]) => {
    switch (status) {
      case "analyzed":
        return <Badge variant="default">Reviewed</Badge>;
      case "submitted":
        return <Badge variant="secondary">Completed</Badge>;
      case "draft":
      default:
        return <Badge variant="outline">Draft</Badge>;
    }
  };

  const isCompleted = (status: StoredEssay["status"]) => {
    return status === "submitted" || status === "analyzed";
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span className={styles.logoText}>Buku Saku</span>
          </Link>
          <nav className={styles.nav}>
            <Link to="/topics">
              <Button variant="outline">Browse Topics</Button>
            </Link>
            {!authLoading && (
              <>{user ? <UserMenu /> : <GoogleSignInButton />}</>
            )}
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>My Essays</h1>
          <p className={styles.subtitle}>
            {isLoading ? "Loading..." : `${essays.length} ${essays.length === 1 ? "essay" : "essays"} in your collection`}
          </p>
          {!user && !authLoading && (
            <div className={styles.loginPrompt}>
              <HardDrive className={styles.promptIcon} />
              <div>
                <p className={styles.promptText}>
                  Your essays are saved locally on this device. Sign in with Google to save to the cloud and access them from anywhere.
                </p>
                <GoogleSignInButton />
              </div>
            </div>
          )}
          {user && (
            <div className={styles.cloudInfo}>
              <Cloud className={styles.cloudInfoIcon} />
              <span>Your essays are automatically saved to the cloud</span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner} />
            <p>Loading essays...</p>
          </div>
        ) : essays.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText className={styles.emptyIcon} />
            <h2 className={styles.emptyTitle}>No essays yet</h2>
            <p className={styles.emptyText}>Start writing your first essay to see it here</p>
            <Link to="/topics">
              <Button className={styles.startButton}>Browse Topics</Button>
            </Link>
          </div>
        ) : (
          <div className={styles.essaysList}>
            {essays.map((essay) => (
              <Card key={essay.id} className={styles.essayCard}>
                <CardHeader>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardBadges}>
                      {getStatusBadge(essay.status)}
                      <Badge variant="outline">{essay.essayType}</Badge>
                      <Badge variant="outline" className={styles.sourceBadge}>
                        {essay.source === "cloud" ? (
                          <>
                            <Cloud className={styles.sourceIcon} />
                            Cloud
                          </>
                        ) : (
                          <>
                            <HardDrive className={styles.sourceIcon} />
                            Local
                          </>
                        )}
                      </Badge>
                    </div>
                    <div className={styles.cardMeta}>
                      {essay.overallBand && (
                        <span className={styles.bandScore}>Band {essay.overallBand}</span>
                      )}
                      {essay.wordCount && essay.wordCount > 0 && (
                        <span className={styles.wordCount}>{essay.wordCount} words</span>
                      )}
                      <span className={styles.cardDate}>{new Date(essay.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <CardTitle className={styles.cardTitle}>{essay.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={styles.cardActions}>
                    {!isCompleted(essay.status) ? (
                      <Link to={`/essay/write/${essay.id}`}>
                        <Button variant="default">
                          <Edit className={styles.actionIcon} />
                          Continue Writing
                        </Button>
                      </Link>
                    ) : (
                      <>
                        <Link to={`/essay/write/${essay.id}`}>
                          <Button variant="outline">
                            <Eye className={styles.actionIcon} />
                            View Essay
                          </Button>
                        </Link>
                        <Link to={`/essay/review/${essay.id}`}>
                          <Button variant="default">
                            <FileText className={styles.actionIcon} />
                            {essay.status === "analyzed" ? "View Review" : "Get Review"}
                          </Button>
                        </Link>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      className={styles.deleteButton}
                      onClick={() => handleDelete(essay)}
                    >
                      <Trash2 className={styles.actionIcon} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
