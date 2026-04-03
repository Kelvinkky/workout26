import { notFound } from "next/navigation";

import { Card } from "@/components/card";
import { MarkdownContent } from "@/components/markdown-content";
import { SectionHeader } from "@/components/section-header";
import { requireUser } from "@/lib/auth/session";
import { getMealAssignmentById } from "@/lib/planner/queries";

export default async function MealDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const user = await requireUser();
  const assignment = await getMealAssignmentById(user.id, assignmentId);

  if (!assignment) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Card>
        <SectionHeader eyebrow="Meal detail" title={assignment.meal.title} detail={assignment.dailyPlan.planDate} />
        <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-slate-400">
          {assignment.meal.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-300">
          <span>{assignment.meal.calories} kcal</span>
          <span>{assignment.meal.protein}g protein</span>
          <span>{assignment.meal.carbs}g carbs</span>
          <span>{assignment.meal.fat}g fats</span>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <SectionHeader eyebrow="Ingredients" title="What you need" />
          <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {assignment.meal.recipe.recipeIngredients.map((ingredient) => (
              <li
                key={ingredient.id}
                className="rounded-3xl border border-slate-200/80 px-4 py-3 dark:border-white/10"
              >
                {ingredient.quantity} {ingredient.unit} {ingredient.ingredient.name}
                {ingredient.preparation ? `, ${ingredient.preparation}` : ""}
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card>
            <SectionHeader eyebrow="Recipe" title="Steps" />
            <div className="mt-5">
              <MarkdownContent source={assignment.meal.recipe.stepsMarkdown} />
            </div>
          </Card>

          <Card>
            <SectionHeader eyebrow="Prep notes" title="Make it easy" />
            <div className="mt-5 space-y-5">
              <MarkdownContent source={assignment.meal.recipe.prepNotesMarkdown} />
              <MarkdownContent source={assignment.meal.recipe.substitutionsMarkdown} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
