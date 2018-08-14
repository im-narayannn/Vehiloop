import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../../../core/services/common.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';

import {Categories, Category} from '../category/category.model';

import { TreeModel } from 'ng2-tree';

@Injectable()
export class CategoriesService implements Resolve<any>
{
    products: any[];

    onProductsChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onCategoriesChanged: BehaviorSubject<any> = new BehaviorSubject({});
    _categoriesListEndPoints = "otak/category/getCategoryList"///34";


    categoryList: Category[] = new Array<Category>();

    categories:Category[] = new Array<Category>();

    dropdownSettings = {};

    public tree: TreeModel;

    seletecedCategory:string;

    managerCompanyId:number = null;

    categoriesTree : TreeModel [] = new Array<TreeModel>();
    


    constructor(
        private http: HttpClient,
        private sessionHelper: SessionHelperService,
        private httpClientService :HttpRestClientService,
        private commonService:CommonService
    )
    {
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {
        this.getCompanyId();
    }

    getCompanyId(){
        this.commonService.getManagerCompanyId().subscribe(
            response=>{
                if(response){
                    this.managerCompanyId = response;
                    this.getCategories();
                }
            },
            error=>{
                this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    getCategories(currentPage?:number,pageSize?:number){

        currentPage = this.commonService.getCurrentPage(currentPage);
        pageSize    = 1000;
        if(this.managerCompanyId){
            let httpParams=new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
            this.httpClientService.search(this._categoriesListEndPoints+"/"+this.managerCompanyId,httpParams).subscribe(
                (httpResponse:Categories)=>{
                   if(httpResponse){
                       console.log(httpResponse);
                        this.categoryList = httpResponse.content; 
                        this.onCategoriesChanged.next(httpResponse);
                   }
                },
                error=>{
                    this.httpClientService.showMessage("Something went wrong . Please Try later ");
                }
            );
        }
       
    }


    getProducts(): Promise<any>
    {
        return new Promise((resolve, reject) => {
            this.http.get('api/e-commerce-products')
                .subscribe((response: any) => {
                    this.products = response;
                    this.onProductsChanged.next(this.products);
                    resolve(response);
                }, reject);
        });
    }
}
