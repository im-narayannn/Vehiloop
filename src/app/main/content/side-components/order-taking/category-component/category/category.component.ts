import { IMAGE_END_POINT } from '../../../../../../core/security/global';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { CategoryService } from './category.service';
import { fuseAnimations } from '../../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { Product } from './category.model';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FuseUtils } from '../../../../../../core/fuseUtils';
import { MatSnackBar } from '@angular/material';
import { Location } from '@angular/common';

import { TreeModel } from 'ng2-tree';

import {CategoryModel, Categories, Category, Users,User , CategoryTree, DropDown} from './category.model';

import {CategoriesService } from '../categories/categories.service';
import { CommonService } from '../../../../../../core/services/common.service';

@Component({
    selector     : 'category',
    templateUrl  : './category.component.html',
    styleUrls    : ['./category.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class CategoryComponent implements OnInit, OnDestroy
{
    categoryModel = new  CategoryModel();   
    
    onCategoryChanged: Subscription;
    onUsersChanged    : Subscription;
    onCategoryListChanged : Subscription;
    onLocalCategoryListChanged: Subscription;

    imageDownloadPoints = IMAGE_END_POINT;

    imageUploadEndpoints = "otak/category/uploadImage";

    pageType: string;
    categoryForm: FormGroup;

    users:User[] = new Array<User>();
    usersDropdown:DropDown[] = new Array<DropDown>();

    selectedUsers:DropDown[] = new Array<DropDown>();

    categories:Category[] = new Array<Category>();

    dropdownSettings = {};

    public tree: TreeModel;

    seletecedCategory:Category;

    categoriesTree : TreeModel [] = new Array<TreeModel>();


    constructor(
        private categoryService: CategoryService,
        private categoriesService : CategoriesService,
        private formBuilder: FormBuilder,
        public snackBar: MatSnackBar,
        private location: Location,
        private categoriesSerivce:CategoriesService
    )
    {}



    ngOnInit()
    {
        // Subscribe to update product on changes
        
        this.onCategoryChanged =
            this.categoryService.onCategoryChanged
                .subscribe(categoryModel => {
                    if ( categoryModel )
                    {
                        if(categoryModel.id){
                            this.categoryModel = categoryModel;
                            this.pageType = 'edit';
                            this.setSelectedUsers();
                            this.setSelectedCategory();
                        }
                    }
                    else
                    {
                        this.pageType = 'new';
                        this.categoryModel = new CategoryModel();
                    }

                    this.categoryForm = this.createProductForm();
                });

        this.onUsersChanged = this.categoryService.onUsersChanged
            .subscribe(result =>{
                this.users = this.categoryService.users;
                this.initializeDropdown();
        });    

        this.onCategoryListChanged = this.categoriesService.onCategoriesChanged.subscribe(
            (response:Category[])=>{
                if(response.length>0){
                    this.categories = response;
                    this.initializeCategory();
                }
            }
        );

        this.onLocalCategoryListChanged = this.categoryService.onCategoriesChanged.subscribe(
            (response:Category[])=>{
                if(response.length>0){
                    this.categories = response;
                    this.initializeCategory();
                }
            }
        )

        

        this.dropdownSettings = { 
            isCollapsedOnInit:true,
            singleSelection: false, 
            text:"Select Agents",
            selectAllText:'Select All',
            unSelectAllText:'UnSelect All',
            enableSearchFilter: true,
            classes:"myclass custom-class"
          };    
    }

    initializeCategory(){
        this.seletecedCategory =null;
        if(this.categoryModel){
            this.initializeCategoryTree(this.categories,this.categoryModel.parentCategory);
        }
        else{
            this.initializeCategoryTree(this.categories);
        }
    }

    onFileUploaded(event:any){
        if(event){
            let categoryId:number = this.categoryService.routeParams.id;
            this.categoryService.getCategoryById(categoryId)
        }
    }

    setSelectedCategory(){
        if(this.categoryModel.parentCategory){
            this.initializeCategoryTree(this.categories,this.categoryModel.parentCategory);
        }
    }

    setSelectedUsers(){
        this.selectedUsers = [];
        if(this.categoryModel.agentIdList){
            if(this.categoryModel.agentIdList.length>0){
                if(this.usersDropdown.length>0){
                    this.usersDropdown.forEach(user=>{
                        this.categoryModel.agentIdList.forEach(agentId=>{
                            let userId = +user.id;
                            if(userId == agentId){
                                this.selectedUsers.push(user);
                            }
                        });
                    })
                }    
            }
        }
        
    }


    createProductForm()
    {
        return this.formBuilder.group({
            name            : [this.categoryModel.name]
        });
    }

    removeParentCategory(){
        this.seletecedCategory =null;
        this.categoryModel.parentCategory = null;
    }

    isSelected(category:Category,selectedCategoryId):boolean{
        let response: boolean = true;
        if(selectedCategoryId != null && selectedCategoryId != undefined){
            if(category.id == selectedCategoryId){
                this.seletecedCategory = new Category();
                this.seletecedCategory = category;
                response = false;
            }
        }
        return response;
    }

    initializeCategoryTree(categories:Category[],selectedCategoryId?:number){
        this.categoriesTree = new Array<TreeModel>();
        categories.forEach(cat=>{
            let collaplse = this.isSelected(cat,selectedCategoryId);
            let categoryTree :TreeModel = {
                id       :   cat.id,
                value    :   cat.categoryImagePath ? cat.categoryImagePath : cat.name,
                settings :   {
                    isCollapsedOnInit: collaplse,
                    rightMenu: false,
                },
                additionalData:[cat.name]
            } 
            if(cat.childCategory){
                let treeModel = this.checkCategory(cat,categoryTree);
                if(treeModel){
                    categoryTree.children.push(this.checkCategory(cat,categoryTree,selectedCategoryId));
                }
            }
            this.categoriesTree.push(categoryTree);            
        })
        this.tree = {
            id:0,
            value: "Select Category",
            children : this.categoriesTree,
            additionalData:["Select Category"]
        }
    }

    checkCategory(category:Category,treeLoop:TreeModel,selectedCategoryId?:number):TreeModel{
        let internalChild =  new Array<TreeModel>();
        let childList:Category[] = category.childCategory;
        childList.forEach(val=>{
            let collaplse = this.isSelected(val,selectedCategoryId);
            let categoryTree:TreeModel={
                id: val.id,
                value : val.categoryImagePath?val.categoryImagePath:val.name,
                additionalData:[val.name],
                settings: {
                    isCollapsedOnInit: collaplse,
                    rightMenu: false,
                },
            }
            if(val.childCategory){
                let treeModel = this.checkCategory(val,categoryTree);
                if(treeModel){
                    categoryTree.children.push(this.checkCategory(val,categoryTree,selectedCategoryId));
                }    
            }
            internalChild.push(categoryTree);
        });
        treeLoop.children = internalChild;
        return treeLoop;
    }

    initializeDropdown(){
        this.usersDropdown = [];
        this.users.forEach(
            value=>{
                let dropdown = new DropDown();
                dropdown.id = value.id.toString();
                dropdown.itemName = value.firstName+" "+value.lastName;
                this.usersDropdown.push(dropdown);
            }
        )
        if(this.categoryModel){
            this.selectedUsers = [];
            if(this.categoryModel.agentIdList){
                this.categoryModel.agentIdList.forEach(value=>{
                    this.usersDropdown.forEach(user=>{
                        let userId:number = +user.id;
                        if(value == userId){
                            this.selectedUsers.push(user);
                        }
                    })
                });
            }
        }
    }


    deleteImage(categoryModel:CategoryModel){
        this.categoryService.deleteCategoryImage(categoryModel.id);
    }

    isCategoryImage(value:string){
        if(value.includes(")")){
            return false;
        }
        else{
            return true;
        }
    }

    getImageClass(value:string){
        if(value){
            if(value.includes("/")){
                return "avatar-changes";
            }
            else{
                return "product-image";
            }
        }
        else{
            return "product-image";
        }
        
    }

    getImagePath(value:string){
        if(value){
            if(value.includes("/")){
                return this.imageDownloadPoints+value;
            }
            else{
                return "assets/images/ecommerce/product-image-placeholder.png";
            }
        }
        else{
            return "assets/images/ecommerce/product-image-placeholder.png";
        }
    }
    

    handleSelected(event:any){
        this.seletecedCategory = new Category();
        this.seletecedCategory.id =  event.node.node.id;
        this.seletecedCategory.name = event.node.node.additionalData[0];
        this.seletecedCategory.categoryImagePath = event.node.node.value;
        this.categoryModel.parentCategory = event.node.node.id;
    }


    initializationOfItems(){
        let agents:number[]=[];
        this.selectedUsers.forEach(value=>{
            agents.push(+value.id);
        });
        this.categoryModel.agentIdList = agents;
        this.categoryModel.companyId   = this.categoriesSerivce.managerCompanyId;
    }

    addOrUpdateCategory(){
        this.initializationOfItems();
        this.categoryService.addOrUpdateCategory(this.categoryModel);
    }    

    ngOnDestroy()
    {
        this.onCategoryChanged.unsubscribe();
        this.onUsersChanged.unsubscribe();
        this.onCategoryListChanged.unsubscribe();

        if(this.onLocalCategoryListChanged){
            this.onLocalCategoryListChanged.unsubscribe();
        }
        // this.onCategoryChanged =  null;
        // this.onUsersChanged = null;
        // this.onCategoryListChanged = null;
        // this.onLocalCategoryListChanged = null;
    }
}
