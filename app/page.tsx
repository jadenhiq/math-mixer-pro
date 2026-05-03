"use client";

import { useEffect, useRef, useState } from "react";
import ConditionForm from "@/components/ConditionForm";
import Header from "@/components/Header";
import LoadingScreen from "@/components/LoadingScreen";
import ProblemView from "@/components/ProblemView";
import SaveDialog from "@/components/SaveDialog";
import ShareDialog from "@/components/ShareDialog";
import SettingsModal from "@/components/SettingsModal";
import TopicSelector from "@/components/TopicSelector";
import {
  deleteGradeTopic,
  prependGradeTopics,
  readGradeTopics,
} from "@/lib/gradeTopics";
import {
  markGeneratedTopic,
  readGeneratedTopicKeys,
  topicKey,
} from "@/lib/generatedTopics";
import { loadSettings } from "@/lib/settings";
import { getShareUrl } from "@/lib/share";
import {
  getOrCreateFolder,
  getProblem,
  RECENT_GENERATED_FOLDER_NAME,
  saveProblem,
  uid,
} from "@/lib/storage";
import type { ConditionInput, ProblemText, Settings, Topic } from "@/types";

type Stage = "input" | "topics" | "generating" | "result";

export default function HomePage() {
  const [stage, setStage] = useState<Stage>("input");
  const [condition, setCondition] = useState<ConditionInput>({
    grade: "초6",
    concept: "",
    difficulty: "applied",
  });
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [problem, setProblem] = useState<ProblemText | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [loadingStage, setLoadingStage] = useState<"topics" | "problem" | "image">("topics");
  const [imageLoading, setImageLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoSavedProblemId, setAutoSavedProblemId] = useState<string | null>(
    null
  );
  const [generatedTopicKeys, setGeneratedTopicKeys] = useState<string[]>([]);

  const [gradeTopics, setGradeTopics] = useState<Topic[]>([]);
  const [gradeTopicsLoading, setGradeTopicsLoading] = useState(false);
  const [gradeTopicsError, setGradeTopicsError] = useState<string | null>(null);
  const gradeFetchId = useRef(0);

  function requireKeys(): Settings | null {
    const s = loadSettings();
    if (!s.geminiApiKey) {
      setError("Gemini API 키가 필요합니다. 우측 상단 ⚙ 설정에서 입력해주세요.");
      setSettingsOpen(true);
      return null;
    }
    return s;
  }

  useEffect(() => {
    setGeneratedTopicKeys(readGeneratedTopicKeys());
  }, []);

  // On grade change: load stored list from localStorage. If this grade has
  // never been fetched before (key missing), kick off a one-time auto-fetch.
  useEffect(() => {
    if (stage !== "input") return;
    if (!condition.grade) return;
    const stored = readGradeTopics(condition.grade);
    if (stored === null) {
      setGradeTopics([]);
      setGradeTopicsError(null);
      void fetchGradeTopics({ isInitial: true });
    } else {
      setGradeTopics(stored);
      setGradeTopicsError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [condition.grade, stage]);

  async function fetchGradeTopics(opts: { isInitial: boolean }) {
    const s = loadSettings();
    if (!s.geminiApiKey) {
      if (!opts.isInitial) {
        setError("Gemini API 키가 필요합니다. 우측 상단 ⚙ 설정에서 입력해주세요.");
        setSettingsOpen(true);
      }
      return;
    }
    const reqId = ++gradeFetchId.current;
    setGradeTopicsLoading(true);
    setGradeTopicsError(null);

    // Snapshot existing titles so we ask the model to avoid them even while
    // the user continues interacting with the form.
    const existingTitles = (readGradeTopics(condition.grade) ?? []).map(
      (t) => t.title
    );

    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-gemini-key": s.geminiApiKey,
          "x-text-model": s.textModel,
        },
        body: JSON.stringify({
          condition: {
            grade: condition.grade,
            concept: "",
            difficulty: condition.difficulty,
          },
          existingTitles,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "추천 실패");
      if (reqId !== gradeFetchId.current) return;

      // Filter out any titles the model still repeated, just in case.
      const existingSet = new Set(existingTitles.map((s) => s.trim()));
      const fresh = (data.topics as Topic[]).filter(
        (t) => t?.title && !existingSet.has(t.title.trim())
      );
      const merged = prependGradeTopics(condition.grade, fresh);
      setGradeTopics(merged);
    } catch (e: unknown) {
      if (reqId !== gradeFetchId.current) return;
      setGradeTopicsError(e instanceof Error ? e.message : String(e));
    } finally {
      if (reqId !== gradeFetchId.current) return;
      setGradeTopicsLoading(false);
    }
  }

  function regenerateGradeTopics() {
    setError(null);
    void fetchGradeTopics({ isInitial: false });
  }

  function removeGradeTopic(id: string) {
    if (!condition.grade) return;
    const next = deleteGradeTopic(condition.grade, id);
    setGradeTopics(next);
  }

  async function fetchTopics() {
    setError(null);
    const s = requireKeys();
    if (!s) return;
    setLoadingStage("topics");
    setStage("generating");
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-gemini-key": s.geminiApiKey,
          "x-text-model": s.textModel,
        },
        body: JSON.stringify({ condition }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "주제 생성 실패");
      setTopics(data.topics);
      setStage("topics");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStage("input");
    }
  }

  function pickGradeTopic(t: Topic) {
    if (generatedTopicKeys.includes(topicKey(t))) {
      setError("이미 문제를 생성한 주제입니다. 다른 주제를 선택하세요.");
      return;
    }
    const concept = t.concept?.trim();
    if (!concept) {
      setError("추천 주제에 개념 정보가 없습니다. 개념을 직접 입력 후 다시 시도하세요.");
      return;
    }
    const next = { ...condition, concept };
    setCondition(next);
    void generateProblem(t, next);
  }

  async function generateProblem(t: Topic, condOverride?: ConditionInput) {
    setError(null);
    if (generatedTopicKeys.includes(topicKey(t))) {
      setError("이미 문제를 생성한 주제입니다. 다른 주제를 선택하세요.");
      return;
    }
    const s = requireKeys();
    if (!s) return;
    const cond = condOverride ?? condition;
    setTopic(t);
    setLoadingStage("problem");
    setStage("generating");
    try {
      const res = await fetch("/api/problem", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-gemini-key": s.geminiApiKey,
          "x-text-model": s.textModel,
        },
        body: JSON.stringify({ condition: cond, topic: t }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "문제 생성 실패");
      const generated: ProblemText = data.problem;
      let storedProblemId: string | null = null;
      try {
        storedProblemId = await saveRecentGeneratedProblem(generated, t, cond);
      } catch (storageError) {
        setError(
          storageError instanceof Error
            ? storageError.message
            : String(storageError)
        );
      }
      setGeneratedTopicKeys(markGeneratedTopic(t));
      setProblem(generated);
      setImageData(null);
      setStage("result");
      void generateImage(generated.imagePrompt, s, {
        storedProblemId,
        problem: generated,
        topic: t,
        condition: cond,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStage("topics");
    }
  }

  async function saveRecentGeneratedProblem(
    generated: ProblemText,
    pickedTopic: Topic,
    cond: ConditionInput
  ): Promise<string> {
    const folder = await getOrCreateFolder(RECENT_GENERATED_FOLDER_NAME);
    const id = uid();
    await saveProblem({
      id,
      createdAt: Date.now(),
      title: pickedTopic.title || "최근 생성 문제",
      condition: cond,
      topic: pickedTopic,
      problem: generated,
      imageData: null,
      folderId: folder.id,
      tags: [
        cond.concept,
        cond.difficulty,
        ...(pickedTopic.tags ?? []),
        RECENT_GENERATED_FOLDER_NAME,
      ].filter(Boolean),
    });
    setAutoSavedProblemId(id);
    return id;
  }

  async function generateImage(
    prompt: string,
    override?: Settings,
    persist?: {
      storedProblemId: string | null;
      problem: ProblemText;
      topic: Topic;
      condition: ConditionInput;
    }
  ) {
    const s = override ?? loadSettings();
    if (!s.geminiApiKey) return;
    setImageLoading(true);
    try {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-gemini-key": s.geminiApiKey,
          "x-image-model": s.imageModel,
        },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "이미지 생성 실패");
      setImageData(data.imageData);
      if (persist?.storedProblemId) {
        const existing = await getProblem(persist.storedProblemId);
        if (existing) {
          await saveProblem({
            ...existing,
            condition: persist.condition,
            topic: persist.topic,
            problem: persist.problem,
            imageData: data.imageData,
          });
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setImageLoading(false);
    }
  }

  function reset() {
    setTopics([]);
    setTopic(null);
    setProblem(null);
    setImageData(null);
    setAutoSavedProblemId(null);
    setStage("input");
  }

  function updateProblem(next: ProblemText) {
    setProblem(next);
    if (!autoSavedProblemId || !topic) return;
    void (async () => {
      const existing = await getProblem(autoSavedProblemId);
      if (!existing) return;
      await saveProblem({
        ...existing,
        problem: next,
        imageData,
      });
    })();
  }

  async function confirmSave(args: {
    title: string;
    tags: string[];
    folderId: string | null;
  }) {
    if (!problem || !topic) return;
    const existing = autoSavedProblemId
      ? await getProblem(autoSavedProblemId)
      : undefined;
    const savedId = autoSavedProblemId ?? uid();
    await saveProblem({
      id: savedId,
      createdAt: existing?.createdAt ?? Date.now(),
      title: args.title,
      condition,
      topic,
      problem,
      imageData,
      folderId: args.folderId,
      tags: args.tags,
    });
    setAutoSavedProblemId(savedId);
    setSaveOpen(false);
    setError(null);
    alert("보관함에 저장되었습니다.");
  }

  async function createShare(title: string) {
    if (!problem || !topic) return;
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title,
        condition,
        topic,
        problem,
        imageData,
        sourceProblemId: autoSavedProblemId,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "공유 링크 생성 실패");
    const shared = data.shared;
    setShareUrl(getShareUrl(shared.id));
  }

  return (
    <div className="min-h-screen">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-4 py-3 no-print">
            {error}
          </div>
        )}

        {stage === "input" && (
          <ConditionForm
            value={condition}
            onChange={setCondition}
            onSubmit={fetchTopics}
            onPickGradeTopic={pickGradeTopic}
            onRegenerateGradeTopics={regenerateGradeTopics}
            onDeleteGradeTopic={removeGradeTopic}
            loading={false}
            gradeTopics={gradeTopics}
            gradeTopicsLoading={gradeTopicsLoading}
            gradeTopicsError={gradeTopicsError}
            generatedTopicKeys={generatedTopicKeys}
          />
        )}

        {stage === "generating" && <LoadingScreen stage={loadingStage} />}

        {stage === "topics" && (
          <TopicSelector
            topics={topics}
            onSelect={(t) => generateProblem(t)}
            onRegenerate={fetchTopics}
            loading={false}
            generatedTopicKeys={generatedTopicKeys}
          />
        )}

        {stage === "result" && problem && topic && (
          <ProblemView
            condition={condition}
            topic={topic}
            problem={problem}
            onProblemChange={updateProblem}
            imageData={imageData}
            imageLoading={imageLoading}
            onRegenerateImage={() =>
              problem && topic
                ? void generateImage(problem.imagePrompt, undefined, {
                    storedProblemId: autoSavedProblemId,
                    problem,
                    topic,
                    condition,
                  })
                : undefined
            }
            onSave={() => setSaveOpen(true)}
            onShare={() => {
              setShareUrl(null);
              setShareOpen(true);
            }}
            onReset={reset}
          />
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={() => window.dispatchEvent(new Event("settings-updated"))}
      />

      <SaveDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        defaultTitle={topic?.title ?? "새 문제"}
        defaultTags={[
          condition.concept,
          condition.difficulty,
          ...(topic?.tags ?? []),
        ].filter(Boolean)}
        onConfirm={confirmSave}
      />

      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        defaultTitle={topic?.title ?? "공유 문제"}
        shareUrl={shareUrl}
        onCreate={createShare}
      />
    </div>
  );
}
