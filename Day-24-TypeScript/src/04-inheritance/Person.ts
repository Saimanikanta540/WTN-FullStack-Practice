export class Person {
  public name: string;
  protected email: string;

  constructor(name: string, email: string) {
    this.name = name.trim();
    this.email = email.trim();
  }

  public getEmail(): string {
    return this.email;
  }

  public getDetails(): string {
    return `Person -> Name: ${this.name} | Email: ${this.email}`;
  }
}
