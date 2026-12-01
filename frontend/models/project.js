export class Project {
  constructor({
    id,
    name,
    key,
    createdAt,
    flags = [],
  }) {
    this.id = id;
    this.name = name;
    this.key = key;
    this.createdAt = createdAt;
    this.flags = flags;
  }
}
