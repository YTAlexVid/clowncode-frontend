// Приведение ответов backend (/tasks) к виду, который ждут экраны.
// Backend отдает { id, title, description, difficulty, topic, created_by }.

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
    // примеры и ограничения backend пока не хранит: экран скрывает пустые разделы
    examples: [],
    constraints: [],
  };
}
