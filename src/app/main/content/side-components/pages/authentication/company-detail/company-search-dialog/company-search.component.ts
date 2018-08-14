import { Component, OnInit,Inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../../core/animations';
import {Company} from './company-search.model';
import {CompanySearchService} from './company-search.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../../core/security/session-helper.service';
import {MatSnackBar} from '@angular/material';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material';

@Component({
    selector   : 'company-search',
    templateUrl: './company-search.component.html',
    styleUrls  : ['./company-search.component.scss'],
    animations : fuseAnimations,
    providers  :[CompanySearchService]
})
export class CompanySearchComponent implements OnInit
{
    companySearchForm: FormGroup;
    companySearchFormErrors: any;
    companies:Company[];
    companyName:string;
    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private companySearchService:CompanySearchService,
        private router: Router,
        private sessionHelper:SessionHelperService,
        private snackBar:MatSnackBar,
        public dilogRef:MatDialogRef<CompanySearchComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });

        this.companySearchFormErrors = {
            companyName: {}
        };
    }

    onNoClick(): void {
      this.dilogRef.close();
    }
    close(){
      this.dilogRef.close();
    }

    ngOnInit()
    {
        this.companySearchForm = this.formBuilder.group({
            companyName           : ['',Validators.maxLength(100)],
        });

        this.companySearchForm.valueChanges.subscribe(() => {
            this.onAccountFormValuesChanged();
        });
    }

    selectedCompany(company:any){
      this.dilogRef.close(company);
    }
    search(){
      //this.companies=<Array<Company>>[{name:'first'},{name:'second'}];
      this.companySearchService.search(this.companyName).subscribe(
        httpResponse=>{
          this.companies=httpResponse;
        },
        error=>{
          this.snackBar.open(error.error.error,"OK", {
              verticalPosition: 'top',
              duration        : 2000
          });
        }
      );
    }

    onAccountFormValuesChanged()
    {
        for ( const field in this.companySearchFormErrors )
        {
            if ( !this.companySearchFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.companySearchFormErrors[field] = {};

            // Get the control
            const control = this.companySearchForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.companySearchFormErrors[field] = control.errors;
            }
        }
    }
}
