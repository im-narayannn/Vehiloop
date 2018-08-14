import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../../../core/services/common.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {HttpRestClientService} from '../../../../../../core/security/http-client.service';

import {Categories, Category, Users,User, CategoryModel} from './category.model';


import {CategoriesService } from '../categories/categories.service';
import {Router} from '@angular/router';

@Injectable()
export class CategoryService implements Resolve<any>
{
    routeParams: any;
    product: any;
    
    onCategoryChanged: BehaviorSubject<CategoryModel> = new BehaviorSubject(null);
    onUsersChanged: BehaviorSubject<any> = new BehaviorSubject({}); 
    onCategoriesChanged: BehaviorSubject<Category[]> = new BehaviorSubject([]);

    managerCompanyId:number = null;

    managerAgentList         = "accounts/user/child";
    _categoriesListEndPoints = "otak/category/getCategoryList"///34";
    _addNewCategory          = "otak/category/addNewCategory";
    _categoryByIdEndPoints   = "otak/category/getCategoryById"//23"
    _updateCategoryEndPoints = "otak/category/updateCategory";
    _deleteCategoryImage     = "otak/category/deleteImage"//id;

    users:User[] = new Array<User>();

    categoryList:Category[]=[];

    constructor(
        private http: HttpClient,
        private sessionHelper: SessionHelperService,
        private httpClientService :HttpRestClientService,
        private categoriesService: CategoriesService,
        private router           : Router,
        private commonService    : CommonService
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
        this.routeParams = route.params;
        this.getCompanyId();
        this.getManagerAgents();
        this.openCategoryScreen(); 
    }


    openCategoryScreen(){
        if(this.routeParams.id === 'new' ){
            this.onCategoryChanged.next(null);
        }
        else{
            this.getCategoryById(this.routeParams.id);
        }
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
                            this.onCategoriesChanged.next(httpResponse.content);
                    }
                    },
                    error=>{
                        this.httpClientService.showMessage("Something went wrong . Please Try later ");
                    }
                );
            }
    }




    getCategoryById(id:number){
        this.httpClientService.getData(this._categoryByIdEndPoints+"/"+id).subscribe(
            (response:Category)=>{
                if(response.id){
                    this.parseToCategoryModel(response);
                }
            },
            error=>{
                this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    parseToCategoryModel(category:Category){
        
        let categoryModel               = new CategoryModel();
        categoryModel.id                = category.id;
        categoryModel.agentIdList       = category.agentIdList;
        categoryModel.companyId         = category.companyId;
        categoryModel.name              = category.name;
        categoryModel.parentCategory    = category.parentCategoryId;
        categoryModel.categoryImagePath = category.categoryImagePath;

        this.onCategoryChanged.next(categoryModel);

    }

    addOrUpdateCategory(categoryModel:CategoryModel){
        if(categoryModel.id){
            this.httpClientService.updateData(this._updateCategoryEndPoints,categoryModel).subscribe(
                value=>{
                    this.httpClientService.showMessage(" Category Updated Successfully");  
                    this.router.navigate(["/xyloop/otak/categories"]);  
                },
                error=>{
                    this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
                }
            )
        }
        else{
            categoryModel.companyId = this.categoriesService.managerCompanyId;
            this.httpClientService.postData(this._addNewCategory,categoryModel).subscribe(
                value=>{
                    this.httpClientService.showMessage(" Category Added Successfully");  
                    this.router.navigate(["/xyloop/otak/categories"]);  
                },
                error=>{
                    this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
                }
            );
        }
        
    }

    deleteCategoryImage(id:number){
        this.httpClientService.deleteData(this._deleteCategoryImage+"/"+id).subscribe(
            response=>{
                if(response){
                    this.getCategoryById(this.routeParams.id);
                    this.httpClientService.showMessage(" Image Deleted Successfully ");
                }
                else{
                    this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
                }
            },
            error=>{
                this.httpClientService.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    getManagerAgents(){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            this.httpClientService.getData(this.managerAgentList+"/"+managerId).subscribe(
                (response:Users)=>{
                    if(response.content){
                        this.users = response.content;
                        this.onUsersChanged.next(this.users);
                    }
                }
            )
        }

    }




}
