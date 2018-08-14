export class AbstractResponse {
  public success: boolean;
  public resultStatus: string;
  public message: string;
}

export class AbstractResponseBean<T> extends AbstractResponse {

  public totalNumberOfResults: number;
  public numberOfResultsReturned: number;
  public startIndex: number;
  public object: T;
  public objects: T[];
  public objectId: number;

  constructor(){super();}
}

export class CurrentUser {

  public id: string;
  public name: string;
  public username: string;
  public authorities: Array<UserPermission>;
  public companyId :number;
  public companyName: string;
  public contestIds: number [];
  public superAdmin:boolean;
  public companyAdmin:boolean;
  public candidate:boolean;
  public userRole: UserRole;
  constructor(){}
}

export class UserPermission{

    public authority : string;

    constructor(){}
}

export class UserRole{

  public id : string;
  public name : string;
  public userRoleType : string;

  constructor(){}
}
