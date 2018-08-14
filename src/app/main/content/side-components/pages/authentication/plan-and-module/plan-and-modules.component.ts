import { Component, OnInit} from '@angular/core';
import {BehaviorSubject} from 'rxjs/BehaviorSubject';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {Plan,Module,ModuleSubscription,ModuleSubscriptionObject} from './plan-and-modules.model';
import {PlanAndModulesService} from './plan-and-modules.service';
import {Router,ActivatedRoute} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {MatDialog} from '@angular/material';
import {PlanDialogComponent} from './plan-dialog/plan-dialog.component';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';
import { Subscription } from 'rxjs/Subscription';
import { DatePipe } from '@angular/common';
import {Account} from './../register/register.model';
import { LoginRequest} from './../login/login.model';
import {LoginService} from './../login/login.service';

@Component({
    selector   : 'fuse-register',
    templateUrl: './plan-and-modules.component.html',
    styleUrls  : ['./plan-and-modules.component.scss'],
    animations : fuseAnimations,
    providers  :[PlanAndModulesService,LoginService]
})
export class PlanAndModuleComponent implements OnInit
{
    planForm: FormGroup;
    planFormErrors: any;
    plan:Plan=new Plan();

    selectedModules:ModuleSubscription[]=[];

    planId:number;
    modules:Module[];

    onModulesChanged:Subscription;

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private planAndModulesService:PlanAndModulesService,
        private router: Router,
        private sessionHelper:SessionHelperService,
        private dialog:MatDialog,
        private activatedRoute:ActivatedRoute,
        private httpRest:HttpRestClientService,
        private loginService:LoginService
    )
    {

      this.plan.planId=<any>activatedRoute.snapshot.paramMap.get("id");
      if(this.plan.planId==null){
        httpRest.showMessage("Please Create a plan First");
        this.router.navigate(["pages/auth/create-plan"]);
      }
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });

        this.planFormErrors = {
            name          : {},
            validityDays  : {},
            numberOfUsers : {}
        };

    }

    ngOnInit()
    {
      this.getAllModules();
      // this.onModulesChanged=this.planAndModulesService.onModulesChanged.subscribe(
      //   response=>{
      //     if(response!=null && response!=undefined && response.length!=undefined){
      //       this.modules=response;
      //     }
      //   }
      // );
        this.planForm = this.formBuilder.group({
            name          : ['', [Validators.required,Validators.maxLength(100)]],
            validityDays  : ['',[Validators.maxLength(100),Validators.maxLength(1000)]],
            numberOfUsers : ['', [Validators.required,Validators.maxLength(10000)]],

        });
        this.planForm.valueChanges.subscribe(() => {
            this.onAccountFormValuesChanged();
        });

    }

    continue(){

    }


    addModule(module:ModuleSubscription){

      let moduleSubscription:ModuleSubscription;

        for(let i=0;i<this.modules.length;i++){
          let listModule  = this.modules[i];
          if(listModule.id==module.moduleId){//moduleId
            this.modules.splice(i,1);
            break;
          }
        }
    }
    remove(module:ModuleSubscription){
      let newModule=new Module();
      newModule.id=module.moduleId;
      newModule.name=module.moduleName;
      this.modules.push(newModule);
      for(let i=0;i<this.selectedModules.length;i++){
        let listModule  = this.selectedModules[i];
        if(listModule.moduleId==module.moduleId){
          this.selectedModules.splice(i,1);
          break;
        }
      }
    }


    openDialog(module:ModuleSubscription):void{
        let dialogRef = this.dialog.open(PlanDialogComponent, {
        width: '400px',
        data:module
      });

      dialogRef.afterClosed().subscribe((result:ModuleSubscription) => {
        if(result!=null || result !=undefined){
          let selectedModule:ModuleSubscription=result;
          this.selectedModules.push(selectedModule);
          this.addModule(selectedModule);
        }
      });
    }

    getAllModules(){
      this.planAndModulesService.getAllModules().subscribe(
        httpResponse=>{
          this.modules=httpResponse;
        },
        error=>{
          console.log(" something went wrong ");
        }
      );
    }


    dateConvertor(plan:Plan){
      plan.planSubsriptionDTOs.forEach(value=>{
        if(value.startDate!=null && value.startDate!=undefined){
          let date=new Date(value.startDate);
          var datePipe = new DatePipe("en-US");
          //yyyy-MM-dd HH:mm:ss
          //previous yyy-MM-dd hh:mm:ss
          let customDate = datePipe.transform(date, 'yyyy-MM-dd HH:mm:ss');
          value.startDate=<any>customDate;
        }
      })

    }

    getModuleObject(modules:ModuleSubscription[]):ModuleSubscriptionObject[]{
      let moduleObjects:ModuleSubscriptionObject[] = new Array<ModuleSubscriptionObject>();
      modules.forEach(values=>{
        let moduleObject= new ModuleSubscriptionObject();
        moduleObject.moduleId = values.moduleId;
        moduleObject.startDate = values.startDate;
        moduleObject.totalUsers = values.totalUsers;
        moduleObject.validity  = values.validity;
        moduleObjects.push(moduleObject);
      });
      return moduleObjects;
    }

    createPlan(){
      let moduleObjects:ModuleSubscriptionObject[] = this.getModuleObject(this.selectedModules);
      if(moduleObjects.length>0){
          this.addPlanToManager(moduleObjects);
      }
      else{
        this.login();
      }
    }
    
    login(){
      let loginRequest:LoginRequest = new LoginRequest();
      let currentUser=<any>this.sessionHelper.get('register');
      let userId=currentUser.userId;
      let account:Account = currentUser.account;
      loginRequest.username=account.emailId;
      loginRequest.password=account.password;
      this.loginService.login(loginRequest);
    }

    addPlanToManager(moduleObjects:ModuleSubscriptionObject[]){
      let currentUser=<any>this.sessionHelper.get('register');
      let userId=currentUser.userId;
      this.plan.planSubsriptionDTOs = moduleObjects;

      this.planAndModulesService.savePlan(this.plan).subscribe(
        httpResponse => {
          this.login();
          // let userId=httpResponse;
          // let userObject={userId:userId,account:this.account};
          // this.sessionHelper.set("currentUser",userObject);
        },
        err => {
          console.log(err);
          this.sessionHelper.removeBykey("")
          // this.toastService.showError(err.error.error);
        }
      );
    }

    onAccountFormValuesChanged()
    {
        for ( const field in this.planFormErrors )
        {
            if ( !this.planFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.planFormErrors[field] = {};

            // Get the control
            const control = this.planForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.planFormErrors[field] = control.errors;
            }
        }
    }
}
