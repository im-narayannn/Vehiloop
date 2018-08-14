export class Plan{
  planId:number;
  planSubsriptionDTOs:ModuleSubscriptionObject[];
  constructor(){}
}

export class ModuleSubscription{
  moduleId:number
  moduleName:string;
  totalUsers:number;
  validity:number;
  startDate:Date;
  constructor(){}
}
export class ModuleSubscriptionObject{
  moduleId:number
  totalUsers:number;
  validity:number;
  startDate:Date;
  constructor(){}
}

export class Module{
  id:number;
  name:string;
}
