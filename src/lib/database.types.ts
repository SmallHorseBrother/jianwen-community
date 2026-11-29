export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// 问题状态类型
export type QuestionStatus = "pending" | "published" | "ignored";

// 建议状态类型
export type SuggestionStatus =
  | "pending"
  | "reviewing"
  | "approved"
  | "in_progress"
  | "completed"
  | "rejected";

export type TaskType = "group_summary" | "follow_up" | "todo" | "other";

export type TaskStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";

export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskExecutionMode = "manual" | "ai_assist" | "auto_code";
export type CodingAgent = "codex" | "claude";
export type TaskExecutionStatus =
  | "not_ready"
  | "ready"
  | "queued"
  | "running"
  | "review_required"
  | "done"
  | "failed";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          phone: string | null;
          nickname: string;
          bio: string;
          avatar_url: string | null;
          bench_press: number;
          squat: number;
          deadlift: number;
          is_public: boolean;
          group_identity: string | null;
          profession: string | null;
          group_nickname: string | null;
          specialties: string[];
          fitness_interests: string[];
          learning_interests: string[];
          social_links: Json;
          // V2.0 新增字段
          wechat_id: string | null;
          tags: string[];
          skills_offering: string | null;
          skills_seeking: string | null;
          age: number | null;
          gender: string | null;
          user_role: "member" | "admin" | "super_admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          phone?: string | null;
          nickname: string;
          bio?: string;
          avatar_url?: string | null;
          bench_press?: number;
          squat?: number;
          deadlift?: number;
          is_public?: boolean;
          group_identity?: string | null;
          profession?: string | null;
          group_nickname?: string | null;
          specialties?: string[];
          fitness_interests?: string[];
          learning_interests?: string[];
          social_links?: Json;
          // V2.0 新增字段
          wechat_id?: string | null;
          tags?: string[];
          skills_offering?: string | null;
          skills_seeking?: string | null;
          age?: number | null;
          gender?: string | null;
          user_role?: "member" | "admin" | "super_admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          phone?: string | null;
          nickname?: string;
          bio?: string;
          avatar_url?: string | null;
          bench_press?: number;
          squat?: number;
          deadlift?: number;
          is_public?: boolean;
          group_identity?: string | null;
          profession?: string | null;
          group_nickname?: string | null;
          specialties?: string[];
          fitness_interests?: string[];
          learning_interests?: string[];
          social_links?: Json;
          // V2.0 新增字段
          wechat_id?: string | null;
          tags?: string[];
          skills_offering?: string | null;
          skills_seeking?: string | null;
          age?: number | null;
          gender?: string | null;
          user_role?: "member" | "admin" | "super_admin";
          created_at?: string;
          updated_at?: string;
        };
      };
      // V2.0 新增: Q&A 提问箱
      questions: {
        Row: {
          id: string;
          content: string;
          answer: string | null;
          status: QuestionStatus;
          asker_id: string | null;
          asker_nickname: string | null;
          is_anonymous: boolean;
          tags: string[];
          topic: string | null;
          need_type: string | null;
          audience_value: string | null;
          source_count: number;
          source_platforms: string[];
          source_channels: string[];
          same_question_count: number;
          embedding?: number[] | string | null;
          embedding_model: string | null;
          embedding_input_hash: string | null;
          embedding_updated_at: string | null;
          semantic_cluster_id: string | null;
          imported_key: string | null;
          origin_batch: string | null;
          is_imported: boolean;
          view_count: number;
          is_featured: boolean;
          answered_at: string | null;
          community_answer_count: number; // 群友回答数量
          planet_qid: string | null; // 问题星球 v2 精选题编号
          aliases: string[];
          aliases_text: string | null;
          evidence_count: number | null; // 去重后的独立提问人数（来源证据）
          planet_review_status: string | null;
          canonical_question_id: string | null; // 旧题已合并到的精选题
          related_question_id: string | null;
          is_listed: boolean; // false = 不出现在列表/星图/统计
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          content: string;
          answer?: string | null;
          status?: QuestionStatus;
          asker_id?: string | null;
          asker_nickname?: string | null;
          is_anonymous?: boolean;
          tags?: string[];
          topic?: string | null;
          need_type?: string | null;
          audience_value?: string | null;
          source_count?: number;
          source_platforms?: string[];
          source_channels?: string[];
          same_question_count?: number;
          embedding?: number[] | string | null;
          embedding_model?: string | null;
          embedding_input_hash?: string | null;
          embedding_updated_at?: string | null;
          semantic_cluster_id?: string | null;
          imported_key?: string | null;
          origin_batch?: string | null;
          is_imported?: boolean;
          view_count?: number;
          is_featured?: boolean;
          answered_at?: string | null;
          community_answer_count?: number;
          planet_qid?: string | null;
          aliases?: string[];
          aliases_text?: string | null;
          evidence_count?: number | null;
          planet_review_status?: string | null;
          canonical_question_id?: string | null;
          related_question_id?: string | null;
          is_listed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          content?: string;
          answer?: string | null;
          status?: QuestionStatus;
          asker_id?: string | null;
          asker_nickname?: string | null;
          is_anonymous?: boolean;
          tags?: string[];
          topic?: string | null;
          need_type?: string | null;
          audience_value?: string | null;
          source_count?: number;
          source_platforms?: string[];
          source_channels?: string[];
          same_question_count?: number;
          embedding?: number[] | string | null;
          embedding_model?: string | null;
          embedding_input_hash?: string | null;
          embedding_updated_at?: string | null;
          semantic_cluster_id?: string | null;
          imported_key?: string | null;
          origin_batch?: string | null;
          is_imported?: boolean;
          view_count?: number;
          is_featured?: boolean;
          answered_at?: string | null;
          community_answer_count?: number;
          planet_qid?: string | null;
          aliases?: string[];
          aliases_text?: string | null;
          evidence_count?: number | null;
          planet_review_status?: string | null;
          canonical_question_id?: string | null;
          related_question_id?: string | null;
          is_listed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      // 群友帮答
      community_answers: {
        Row: {
          id: string;
          question_id: string;
          user_id: string | null;
          user_nickname: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          user_id?: string | null;
          user_nickname: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          user_id?: string | null;
          user_nickname?: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      question_reactions: {
        Row: {
          id: string;
          question_id: string;
          reaction_type: "same_question";
          anon_key: string | null;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          reaction_type?: "same_question";
          anon_key?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          reaction_type?: "same_question";
          anon_key?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
      };
      question_edges: {
        Row: {
          id: string;
          question_id: string;
          related_question_id: string;
          similarity: number;
          embedding_similarity: number | null;
          edge_type: string;
          reason: string | null;
          model: string | null;
          origin_batch: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          related_question_id: string;
          similarity: number;
          embedding_similarity?: number | null;
          edge_type?: string;
          reason?: string | null;
          model?: string | null;
          origin_batch?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          related_question_id?: string;
          similarity?: number;
          embedding_similarity?: number | null;
          edge_type?: string;
          reason?: string | null;
          model?: string | null;
          origin_batch?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      // V2.0 新增: 管理员表
      admin_users: {
        Row: {
          user_id: string;
          role: "admin" | "super_admin";
          created_at: string;
        };
        Insert: {
          user_id: string;
          role?: "admin" | "super_admin";
          created_at?: string;
        };
        Update: {
          user_id?: string;
          role?: "admin" | "super_admin";
          created_at?: string;
        };
      };
      // V2.0 新增: 建议箱
      suggestions: {
        Row: {
          id: string;
          user_id: string | null;
          user_nickname: string | null;
          title: string;
          description: string;
          category: "fitness_tool" | "learning_tool" | "community" | "other";
          status:
            | "pending"
            | "reviewing"
            | "approved"
            | "in_progress"
            | "completed"
            | "rejected";
          admin_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          user_nickname?: string | null;
          title: string;
          description: string;
          category?: "fitness_tool" | "learning_tool" | "community" | "other";
          status?:
            | "pending"
            | "reviewing"
            | "approved"
            | "in_progress"
            | "completed"
            | "rejected";
          admin_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          user_nickname?: string | null;
          title?: string;
          description?: string;
          category?: "fitness_tool" | "learning_tool" | "community" | "other";
          status?:
            | "pending"
            | "reviewing"
            | "approved"
            | "in_progress"
            | "completed"
            | "rejected";
          admin_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      feedback_tasks: {
        Row: {
          id: string;
          title: string;
          summary: string | null;
          type: TaskType;
          status: TaskStatus;
          priority: TaskPriority;
          source_group: string;
          source_session_id: string | null;
          source_from: string | null;
          source_to: string | null;
          evidence_json: Json;
          tags_json: Json;
          owner: string | null;
          progress_note: string | null;
          project_name: string | null;
          project_path: string | null;
          execution_mode: TaskExecutionMode;
          coding_agent: CodingAgent | null;
          execution_status: TaskExecutionStatus;
          is_public: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          summary?: string | null;
          type?: TaskType;
          status?: TaskStatus;
          priority?: TaskPriority;
          source_group: string;
          source_session_id?: string | null;
          source_from?: string | null;
          source_to?: string | null;
          evidence_json?: Json;
          tags_json?: Json;
          owner?: string | null;
          progress_note?: string | null;
          project_name?: string | null;
          project_path?: string | null;
          execution_mode?: TaskExecutionMode;
          coding_agent?: CodingAgent | null;
          execution_status?: TaskExecutionStatus;
          is_public?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          summary?: string | null;
          type?: TaskType;
          status?: TaskStatus;
          priority?: TaskPriority;
          source_group?: string;
          source_session_id?: string | null;
          source_from?: string | null;
          source_to?: string | null;
          evidence_json?: Json;
          tags_json?: Json;
          owner?: string | null;
          progress_note?: string | null;
          project_name?: string | null;
          project_path?: string | null;
          execution_mode?: TaskExecutionMode;
          coding_agent?: CodingAgent | null;
          execution_status?: TaskExecutionStatus;
          is_public?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      personal_profiles: {
        Row: {
          id: string;
          owner_id: string;
          slug: string;
          display_name: string;
          headline: string;
          intro: string;
          long_bio: string;
          location: string | null;
          email_public: string | null;
          wechat_public: string | null;
          social_links: Json;
          expertise: string[];
          ai_enabled: boolean;
          ai_welcome_message: string;
          ai_system_prompt: string;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          slug: string;
          display_name: string;
          headline?: string;
          intro?: string;
          long_bio?: string;
          location?: string | null;
          email_public?: string | null;
          wechat_public?: string | null;
          social_links?: Json;
          expertise?: string[];
          ai_enabled?: boolean;
          ai_welcome_message?: string;
          ai_system_prompt?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          slug?: string;
          display_name?: string;
          headline?: string;
          intro?: string;
          long_bio?: string;
          location?: string | null;
          email_public?: string | null;
          wechat_public?: string | null;
          social_links?: Json;
          expertise?: string[];
          ai_enabled?: boolean;
          ai_welcome_message?: string;
          ai_system_prompt?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      personal_entries: {
        Row: {
          id: string;
          profile_id: string;
          entry_type: "resume" | "paper" | "venture" | "project" | "custom";
          title: string;
          subtitle: string | null;
          organization: string | null;
          start_date: string | null;
          end_date: string | null;
          is_ongoing: boolean;
          summary: string | null;
          content: string | null;
          highlights: string[];
          links: Json;
          sort_order: number;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          entry_type: "resume" | "paper" | "venture" | "project" | "custom";
          title: string;
          subtitle?: string | null;
          organization?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          is_ongoing?: boolean;
          summary?: string | null;
          content?: string | null;
          highlights?: string[];
          links?: Json;
          sort_order?: number;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          entry_type?: "resume" | "paper" | "venture" | "project" | "custom";
          title?: string;
          subtitle?: string | null;
          organization?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          is_ongoing?: boolean;
          summary?: string | null;
          content?: string | null;
          highlights?: string[];
          links?: Json;
          sort_order?: number;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      personal_files: {
        Row: {
          id: string;
          profile_id: string;
          entry_id: string | null;
          title: string;
          description: string | null;
          file_path: string;
          file_url: string;
          mime_type: string | null;
          size_bytes: number | null;
          extracted_text: string | null;
          is_public: boolean;
          use_for_ai: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          entry_id?: string | null;
          title: string;
          description?: string | null;
          file_path: string;
          file_url: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          extracted_text?: string | null;
          is_public?: boolean;
          use_for_ai?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          entry_id?: string | null;
          title?: string;
          description?: string | null;
          file_path?: string;
          file_url?: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          extracted_text?: string | null;
          is_public?: boolean;
          use_for_ai?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      articles: {
        Row: {
          id: string;
          title: string;
          content: string;
          summary: string;
          category: string;
          type: "fitness" | "learning";
          tags: string[];
          author_id: string | null;
          author_name: string;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          summary?: string;
          category: string;
          type: "fitness" | "learning";
          tags?: string[];
          author_id?: string | null;
          author_name: string;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          content?: string;
          summary?: string;
          category?: string;
          type?: "fitness" | "learning";
          tags?: string[];
          author_id?: string | null;
          author_name?: string;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      // V2.0 新增: 打卡系统
      check_ins: {
        Row: {
          id: string;
          user_id: string;
          content: string | null;
          image_urls: string[] | null;
          category: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content?: string | null;
          image_urls?: string[] | null;
          category?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content?: string | null;
          image_urls?: string[] | null;
          category?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      check_in_likes: {
        Row: {
          id: string;
          check_in_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          check_in_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          check_in_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      check_in_comments: {
        Row: {
          id: string;
          check_in_id: string;
          user_id: string;
          parent_comment_id: string | null;
          reply_to_user_id: string | null;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          check_in_id: string;
          user_id: string;
          parent_comment_id?: string | null;
          reply_to_user_id?: string | null;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          check_in_id?: string;
          user_id?: string;
          parent_comment_id?: string | null;
          reply_to_user_id?: string | null;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_app_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
