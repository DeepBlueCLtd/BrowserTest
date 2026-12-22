<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:toc="http://www.oxygenxml.com/ns/webhelp/toc" xmlns:index="http://www.oxygenxml.com/ns/webhelp/index" xmlns:oxygen="http://www.oxygenxml.com/functions" xmlns:d="http://docbook.org/ns/docbook" xmlns:whc="http://www.oxygenxml.com/webhelp/components" xmlns="http://www.w3.org/1999/xhtml" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:oxyf="http://www.oxygenxml.com/functions" xmlns:qd="http://deepbluec.com/ns/sonar-quiz" exclude-result-prefixes="#all" version="2.0">

    <!-- Imported here, not by each page stylesheet, because customMainPage.xsl,
         customSearchPage.xsl and customTopicPage.xsl all import this header and
         it calls qd:answer-key(), qd:question-total and qd:course-list
         (SRD 013 WP3, SCO-05) -->
    <xsl:import href="quizAnswerEncoding.xsl"/>
    <xsl:import href="quizQuestionTotal.xsl"/>
    <xsl:import href="courseList.xsl"/>


    <xsl:template match="*:header[contains(@class, 'wh_header_protection')]" mode="copy_template">
        <xsl:if test="oxyf:getParameter('webhelp.show.protection') = 'yes'">
            <xsl:copy>
                <xsl:copy-of select="@*"/>
                <xsl:if test="oxyf:getParameter('webhelp.protection.background.color') != ''">
                    <xsl:attribute name="style">
                        <xsl:text>background-color:</xsl:text>
                        <xsl:value-of select="oxyf:getParameter('webhelp.protection.background.color')"/>
                    </xsl:attribute>
                </xsl:if>
                <div class="header-container mx-auto">
                    <xsl:value-of select="oxyf:getParameter('webhelp.protection.text')"/>
                </div>
            </xsl:copy>
        </xsl:if>
    </xsl:template>

    <!-- Inject instructor password hash into the main header -->
    <xsl:template match="*:header[contains(@class, 'wh_header') and contains(@class, 'c-nav-bar')]" mode="copy_template">
        <xsl:copy>
            <xsl:copy-of select="@*"/>
            <xsl:apply-templates mode="copy_template"/>
            <!-- Hidden span with instructor password hash parameter -->
            <span id="qd-instructor-hash" style="display:none;">
                <xsl:value-of select="oxyf:getParameter('qd-instructor-hash')"/>
            </span>
            <span id="qd-status-container" style="display:none;">
                <xsl:value-of select="oxyf:getParameter('qd-status-container')"/>
            </span>
            <span id="qd-title-selector" style="display:none;">
                <xsl:value-of select="oxyf:getParameter('qd-title-selector')"/>
            </span>
            <span id="qd-db-name" style="display:none;">
                <xsl:value-of select="oxyf:getParameter('qd-db-name')"/>
            </span>
            <!-- Publication question total, counted during the publish
                 (quizQuestionTotal.xsl; SRD 013 SCO-05). data-qd-source says
                 where the map was found, so an empty total can be diagnosed -->
            <span id="qd-question-total" style="display:none;"
                data-qd-source="{$qd:question-total-source}">
                <xsl:value-of select="$qd:question-total"/>
            </span>
            <!-- Key the runtime uses to decode quiz answers (quizAnswerEncoding.xsl) -->
            <span id="qd-answer-key" style="display:none;">
                <xsl:value-of select="qd:answer-key()"/>
            </span>
            <!-- The course's pages, for the course list (course-map/layout.js) -->
            <xsl:call-template name="qd:course-list"/>
        </xsl:copy>
    </xsl:template>

</xsl:stylesheet>
