import { FuseUtils } from '../../../../core/fuseUtils';
import { MatChipInputEvent } from '@angular/material';


export class Outlet{
  id:number;
  name:string;
}
export class Role{
  id:number;
  name:string;
}


export class User{
  id:number;
  image:string;
  firstName:string;
  middleName:string;
  lastName:string;
  email:string;
  contact:number;
  status:boolean;

  createdBy:any;
  createdOn:any;
  updatedBy:any;
  companyDetail:any;
  imagePath:any;

  constructor(user?){};
}

export class PlanSubscription{
  id:number;
  from:Date;
  validity:number;
  users:number

  constructor(){}
}

export class AccountAccesses{
  id:number;
  planSubscription:PlanSubscription;

  constructor(){}
}

export class Plans{
  id:number;
  name:string;

  constructor(){}
}

export class UserSearch{
  id:number;
  emailId:string;
  phoneNo:number;
  password:string;
  accountDetail:string;
  devices:any;
  accountAccesses:AccountAccesses;
  accountAddresses:AccountAccesses[];
  plans:Plans;
}
