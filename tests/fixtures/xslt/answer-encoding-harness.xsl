<?xml version="1.0" encoding="UTF-8"?>
<!--
    Runs quizAnswerEncoding.xsl outside Oxygen (tests only). Stands in for
    Oxygen's oxyf:getParameter, so the module uses its default answer key.
-->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:oxyf="http://www.oxygenxml.com/functions"
    exclude-result-prefixes="#all" version="2.0">
    <xsl:import href="identity.xsl"/>
    <xsl:import href="../../../dita/template/xslt/inc/quizAnswerEncoding.xsl"/>

    <xsl:function name="oxyf:getParameter" as="xs:string">
        <xsl:param name="name" as="xs:string"/>
        <xsl:sequence select="''"/>
    </xsl:function>
</xsl:stylesheet>
