sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";

        return Controller.extend("com.adlsa.lms.certificate.report.controller.App", {
            onInit: function () {
                this.oOwnerComponent = this.getOwnerComponent();
                this.getView().setModel(this.oOwnerComponent.getModel("layoutModel"), "layoutModel");
                this.oRouter = this.oOwnerComponent.getRouter();
                this.oRouter.attachRouteMatched(this.onRouteMatched, this);
            },
    
            onRouteMatched: function (oEvent) {
                var sRouteName = oEvent.getParameter("name"),
                    oArguments = oEvent.getParameter("arguments");
    
                this._updateUIElements();
    
                // Save the current route name
                this.currentRouteName = sRouteName;
                this.currentProduct = oArguments.product;
                this.currentSupplier = oArguments.supplier;
            },
    
            onStateChanged: function (oEvent) {
                var bIsNavigationArrow = oEvent.getParameter("isNavigationArrow"),
                    sLayout = oEvent.getParameter("layout");
    
                this._updateUIElements();
    
            },
    
            // Update the close/fullscreen buttons visibility
            _updateUIElements: function () {
                var oModel = this.oOwnerComponent.getModel("layoutModel"),
                    oUIState;
                this.oOwnerComponent.getHelper().then(function(oHelper) {
                    oUIState = oHelper.getCurrentUIState();
                    oModel.setData(oUIState);
                });
            },
    
            onExit: function () {
                this.oRouter.detachRouteMatched(this.onRouteMatched, this);
                this.oRouter.detachBeforeRouteMatched(this.onBeforeRouteMatched, this);
            }
        });
    });
