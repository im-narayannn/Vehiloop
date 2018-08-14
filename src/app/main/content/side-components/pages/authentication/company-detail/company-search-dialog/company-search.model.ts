export class Company{
  id: number;
  name: string;
  gstin: string;
  childCompanies:Company[];
  constructor(){}
}
