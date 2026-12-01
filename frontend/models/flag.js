export class Flag {
  constructor({
    id,
    projectId,
    name,
    key,
    value,
    createdAt,
    updatedAt,
  }) {
    this.id = id;
    this.projectId = projectId;
    this.name = name;
    this.key = key;
    this.value = value;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
