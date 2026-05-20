"use client";

import { useEffect, useRef, useState } from "react";
import type { FormState, ToolEntry, ToolId } from "@/lib/types";

const STORAGE_KEY = "spendlens_form_state";

const DEFAULT_FORM_STATE: FormState = {
  tools: [],
  teamSize: 1,
  useCase: "mixed",
};

type UseFormPersistReturn = {
  formState: FormState;
  updateFormState: (updates: Partial<FormState>) => void;
  addTool: (tool: ToolEntry) => void;
  removeTool: (toolId: ToolId) => void;
  updateTool: (toolId: ToolId, updates: Partial<ToolEntry>) => void;
  clearForm: () => void;
  isLoaded: boolean;
};

export default function useFormPersist(): UseFormPersistReturn {
  const [formState, setFormState] = useState<FormState>(DEFAULT_FORM_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const skipNextPersist = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      setIsLoaded(true);
      return;
    }

    try {
      const savedFormState = window.localStorage.getItem(STORAGE_KEY);

      if (savedFormState) {
        const parsedFormState = JSON.parse(savedFormState) as Partial<FormState>;

        setFormState({
          ...DEFAULT_FORM_STATE,
          ...parsedFormState,
          tools: parsedFormState.tools ?? DEFAULT_FORM_STATE.tools,
        });
      }
    } catch {
      setFormState(DEFAULT_FORM_STATE);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded || typeof window === "undefined") {
      return;
    }

    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(formState));
  }, [formState, isLoaded]);

  function updateFormState(updates: Partial<FormState>) {
    setFormState((currentFormState) => ({
      ...currentFormState,
      ...updates,
    }));
  }

  function addTool(tool: ToolEntry) {
    setFormState((currentFormState) => {
      if (
        currentFormState.tools.some(
          (existingTool) => existingTool.toolId === tool.toolId,
        )
      ) {
        return currentFormState;
      }

      return {
        ...currentFormState,
        tools: [...currentFormState.tools, tool],
      };
    });
  }

  function removeTool(toolId: ToolId) {
    setFormState((currentFormState) => ({
      ...currentFormState,
      tools: currentFormState.tools.filter((tool) => tool.toolId !== toolId),
    }));
  }

  function updateTool(toolId: ToolId, updates: Partial<ToolEntry>) {
    setFormState((currentFormState) => ({
      ...currentFormState,
      tools: currentFormState.tools.map((tool) =>
        tool.toolId === toolId ? { ...tool, ...updates, toolId } : tool,
      ),
    }));
  }

  function clearForm() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }

    skipNextPersist.current = true;
    setFormState({ ...DEFAULT_FORM_STATE, tools: [] });
  }

  return {
    formState,
    updateFormState,
    addTool,
    removeTool,
    updateTool,
    clearForm,
    isLoaded,
  };
}
