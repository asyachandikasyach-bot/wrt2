import { Link } from "react-router";
import type { Route } from "./+types/home";
import { Button } from "~/components/ui/button/button";
import { BookOpen, Target, Lightbulb, PenTool } from "lucide-react";
import { useAuth } from "~/hooks/use-auth";
import { GoogleSignInButton } from "~/components/auth/google-sign-in-button";
import { UserMenu } from "~/components/auth/user-menu";
import styles from "./home.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Buku Saku Essay Assistant - Master IELTS Writing" },
    {
      name: "description",
      content: "Guided IELTS essay writing assistant using the Think-Plan-Write methodology",
    },
  ];
}

export default function Home() {
  const { user, isLoading } = useAuth();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span className={styles.logoText}>Buku Saku</span>
          </div>
          <div className={styles.headerActions}>
            {!isLoading && (
              <>
                {user ? (
                  <UserMenu />
                ) : (
                  <GoogleSignInButton />
                )}
              </>
            )}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Master IELTS Writing with Guided Clarity</h1>
            <p className={styles.heroSubtitle}>
              A structured, step-by-step assistant that transforms your essay writing from overwhelming to empowering
            </p>
            <Link to="/topics">
              <Button className={styles.ctaButton} size="lg">
                Start Your Essay
              </Button>
            </Link>
          </div>
        </section>

        <section className={styles.methodology}>
          <h2 className={styles.sectionTitle}>The Think-Plan-Write Methodology</h2>
          <div className={styles.methodGrid}>
            <div className={styles.methodCard}>
              <div className={styles.methodIcon}>
                <Lightbulb />
              </div>
              <h3 className={styles.methodTitle}>Think</h3>
              <p className={styles.methodDescription}>
                Analyze the question, identify the essay type, and determine your core arguments (A & B) before writing
                a single word
              </p>
            </div>

            <div className={styles.methodCard}>
              <div className={styles.methodIcon}>
                <Target />
              </div>
              <h3 className={styles.methodTitle}>Plan</h3>
              <p className={styles.methodDescription}>
                Map out your essay structure using proven frameworks like PEEL, with type-specific formulas for
                introduction and conclusion
              </p>
            </div>

            <div className={styles.methodCard}>
              <div className={styles.methodIcon}>
                <PenTool />
              </div>
              <h3 className={styles.methodTitle}>Write</h3>
              <p className={styles.methodDescription}>
                Execute your plan with guided sentence construction, ensuring every paragraph serves its purpose with
                clarity and precision
              </p>
            </div>
          </div>
        </section>

        <section className={styles.features}>
          <div className={styles.featuresList}>
            <div className={styles.feature}>
              <div className={styles.featureCheck}>✓</div>
              <div>
                <h4 className={styles.featureTitle}>52 Real IELTS Topics</h4>
                <p className={styles.featureText}>Across 10 categories with keyword banks</p>
              </div>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureCheck}>✓</div>
              <div>
                <h4 className={styles.featureTitle}>AI-Powered Suggestions</h4>
                <p className={styles.featureText}>Get intelligent guidance for A & B identification</p>
              </div>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureCheck}>✓</div>
              <div>
                <h4 className={styles.featureTitle}>Structured Sentence Builder</h4>
                <p className={styles.featureText}>S-V-O/C slots ensure grammatical accuracy</p>
              </div>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureCheck}>✓</div>
              <div>
                <h4 className={styles.featureTitle}>Essay Review & Feedback</h4>
                <p className={styles.featureText}>AI-powered band scoring with actionable insights</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.cta}>
          <h2 className={styles.ctaTitle}>Ready to Transform Your Writing?</h2>
          <p className={styles.ctaText}>
            Join students who have improved their IELTS writing scores through structured, guided practice
          </p>
          <Link to="/topics">
            <Button className={styles.ctaButton} size="lg">
              Browse Essay Topics
            </Button>
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerText}>© 2024 Buku Saku Essay Assistant. Empowering IELTS writers worldwide.</p>
      </footer>
    </div>
  );
}
