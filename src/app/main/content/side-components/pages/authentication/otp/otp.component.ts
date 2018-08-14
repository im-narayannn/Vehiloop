import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {Account} from '../register/register.model';
import {OTPService} from './otp.service';
import {Router} from '@angular/router';
import {RegistrationService} from '../register/register.service';
import {Otp} from './otp.model';

import {SimpleTimer} from 'ng2-simple-timer';

@Component({
    selector   : 'otp-validation',
    templateUrl: './otp.component.html',
    styleUrls  : ['./otp.component.scss'],
    animations : fuseAnimations,
    providers:[OTPService,RegistrationService]
})
export class FuseOTPComponent implements OnInit
{
    otpForm: FormGroup;
    otpFormErrors: any;
    resendOTP:boolean=false;

    remainSeconds:number;
    timerText:string;
    otpModel:Otp=new Otp();

    counter0 = 30;
    timer0Id: string;
    timer0button = 'Subscribe';

    timer0callback() {
      this.counter0--;
      if(this.counter0==0){
        if(this.timer0Id!=undefined){
          this.simpleTimer.unsubscribe(this.timer0Id);
          this.resendOTP=true;
        }
      }
    }

    subscribeTimer(){
      if(this.counter0==30){
        this.timer0Id = this.simpleTimer.subscribe('otpTimer', () => this.timer0callback());
        console.log('timer 0 Subscribed.');
        this.resendOTP=false;
      }
    }
    unSubscribeTimer() {
      if (this.timer0Id) {
    // Unsubscribe if timer Id is defined
        this.simpleTimer.unsubscribe(this.timer0Id);
        this.timer0Id = undefined;
        this.timerText = 'Subscribe';
        this.counter0=30;
        console.log('timer 0 Unsubscribed.');
      }
      console.log(this.simpleTimer.getSubscription());
    }

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private sessionHelper: SessionHelperService,
        private otpService:OTPService,
        private registrationService:RegistrationService,
        private router:Router,
        private simpleTimer:SimpleTimer
    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });

        this.otpFormErrors = {
            otp          : {}
        };
    }
    onResendOTP(){
      if(this.counter0<=0){
        this.resendOTP=false;
          let userObject=<any>this.sessionHelper.get("register");
          let account=<Account>userObject.account;
          this.counter0=30;
          this.subscribeTimer();
          this.registrationService.createAccount(account).subscribe(
            httpResponse=>{
              let userId=httpResponse;
              let userObject={userId:userId,account:account};
              this.sessionHelper.set("register",userObject);
            },
            error=>{
              console.log(" error "+error);
            }
          );
        }
      }

    // onResendOTP(){
    //   this.resendOTP=false;
    //   let userObject=<any>this.sessionHelper.get("currentUser");
    //   let account=<Account>userObject.account;
    //   this.resendOTPTimer();
    //   this.registrationService.createAccount(account).subscribe(
    //     httpResponse=>{
    //       let userId=httpResponse;
    //       let userObject={userId:userId,account:account};
    //       this.sessionHelper.set("currentUser",userObject);
    //     },
    //     error=>{
    //       console.log(" error "+error);
    //     }
    //   );
    // }

    // resendOTPTimer(){
    //   this.remainSeconds=30;
    //   let interval=setInterval(() => {
    //     this.remainSeconds=this.remainSeconds-1;
    //     if(this.remainSeconds==0){
    //       clearInterval(interval);
    //     }
    //     else{
    //       this.timerText="Resend OTP in "+this.remainSeconds.toString()+" seconds";
    //     }
    //   }, 1000);
    //
    //   setTimeout(()=>{
    //     this.resendOTP=true;
    //     this.timerText="Resend OTP";
    //   //  clearInterval(interval);
    //   },30000);
    //
    // }

    ngOnInit()
    {
        this.otpForm = this.formBuilder.group({
            otp  :  ['', [Validators.required,Validators.max(9999),Validators.min(1000)]]
            // phoneNo:['',[Validators.required,Validators.max(9999999999),Validators.min(1000000000)]]
        });
        this.otpForm.valueChanges.subscribe(() => {
            this.onOtpFormValuesChanged();
        });

        this.simpleTimer.newTimer('otpTimer',1);
        this.subscribeTimer();
        //this.resendOTPTimer();
    }

    onSendOtp(){
      let user:any=this.sessionHelper.get("register");
      let userId=user.userId;
      let account=user.account;
      this.otpModel.phoneNo=account.phoneNo;
      this.otpService.verifyOTP(this.otpModel).subscribe(
        httpResponse=>{
          let value=httpResponse;
          this.router.navigate(["pages/auth/account-detail"]);
        },
        error=>{

        }
      )
    }

    onOtpFormValuesChanged()
    {
        for ( const field in this.otpFormErrors )
        {
            if ( !this.otpFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.otpFormErrors[field] = {};

            // Get the control
            const control = this.otpForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.otpFormErrors[field] = control.errors;
            }
        }
    }
}

function confirmPassword(control: AbstractControl)
{
    if ( !control.parent || !control )
    {
        return;
    }

    const password = control.parent.get('password');
    const passwordConfirm = control.parent.get('passwordConfirm');

    if ( !password || !passwordConfirm )
    {
        return;
    }

    if ( passwordConfirm.value === '' )
    {
        return;
    }

    if ( password.value !== passwordConfirm.value )
    {
        return {
            passwordsNotMatch: true
        };
    }
}
