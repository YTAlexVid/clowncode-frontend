// Приведение ответов backend (/tasks) к виду, который ждут экраны.
// Backend отдает { id, title, description, difficulty, topic, examples, constraints, starter_code, created_by }.

export function toCatalogItem(task) {
  return {
    id: task.id,
    title: task.title,
    difficulty: task.difficulty || 'Easy',
    topic: task.topic || 'Other',
  };
}

export function toProblem(task) {
  return {
    ...toCatalogItem(task),
    intro: task.description,
    examples: task.examples || [],
    constraints: task.constraints || [],
    // шаблон решения по языкам (python, javascript, java, cpp) под конкретную задачу
    starterCode: task.starter_code || {},
  };
}
