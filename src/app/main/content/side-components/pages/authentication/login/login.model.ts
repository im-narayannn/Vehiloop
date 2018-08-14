
export class LoginRequest {

    public username: string;
    public password: string;

    constructor(){}
}

export class User {
  public email: string;
  public firstName: string;
  public lastName: string;
}


export class PasswordResetRequest{
  public email : string;
  public password : string;
  public passwordResetToken : string;

  constructor(){}
}
