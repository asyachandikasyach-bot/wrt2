import { useState } from "react";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/topics";
import { Button } from "~/components/ui/button/button";
import { Input } from "~/components/ui/input/input";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card/card";
import { Badge } from "~/components/ui/badge/badge";
import { Search, BookOpen } from "lucide-react";
import { getAllTopics, getUniqueCategories, getUniqueQuestionTypes, type Topic } from "~/services/topics.server";
import { useAuth } from "~/hooks/use-auth";
import { GoogleSignInButton } from "~/components/auth/google-sign-in-button";
import { UserMenu } from "~/components/auth/user-menu";
import styles from "./topics.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Essay Topics - Buku Saku" },
    { name: "description", content: "Browse IELTS essay topics or create your own" },
  ];
}

export async function loader() {
  const [topics, categories, questionTypes] = await Promise.all([
    getAllTopics(),
    getUniqueCategories(),
    getUniqueQuestionTypes(),
  ]);

  return { topics, categories, questionTypes };
}

export default function Topics({ loaderData }: Route.ComponentProps) {
  const { topics, categories, questionTypes } = loaderData;
  const { user, isLoading: authLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");

  const filteredTopics = topics.filter((topic) => {
    const matchesSearch =
      searchQuery === "" ||
      topic.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.keywords.some((kw) => kw.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || topic.category === selectedCategory;
    const matchesType = selectedType === "All" || topic.question_type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span className={styles.logoText}>Buku Saku</span>
          </Link>
          <nav className={styles.nav}>
            <Link to="/my-essays">
              <Button variant="outline">My Essays</Button>
            </Link>
            {!authLoading && (
              <>{user ? <UserMenu /> : <GoogleSignInButton />}</>
            )}
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>Essay Topics</h1>
          <p className={styles.subtitle}>
            Choose from {topics.length} real IELTS questions across {categories.length} categories
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.searchBar}>
            <Search className={styles.searchIcon} />
            <Input
              type="text"
              placeholder="Search topics or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Category:</span>
            <div className={styles.filterButtons}>
              <Button
                variant={selectedCategory === "All" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("All")}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Type:</span>
            <div className={styles.filterButtons}>
              <Button
                variant={selectedType === "All" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType("All")}
              >
                All
              </Button>
              {questionTypes.map((type) => (
                <Button
                  key={type}
                  variant={selectedType === type ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType(type)}
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.topicsGrid}>
          {filteredTopics.map((topic) => (
            <Card key={topic.id} className={styles.topicCard}>
              <CardHeader>
                <div className={styles.cardBadges}>
                  <Badge variant="secondary">{topic.category}</Badge>
                  <Badge>{topic.question_type}</Badge>
                </div>
                <CardTitle className={styles.cardTitle}>{topic.question}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={styles.keywords}>
                  {topic.keywords.map((keyword, idx) => (
                    <span key={idx} className={styles.keyword}>
                      {keyword}
                    </span>
                  ))}
                </div>
                <Link to={`/think-plan-write/${topic.id}`}>
                  <Button className={styles.startButton}>Start Essay</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTopics.length === 0 && (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>No topics found matching your criteria</p>
          </div>
        )}
      </main>
    </div>
  );
}
