<?xml version="1.0" encoding="UTF-8"?>
<!--
    Runs the Course map page stylesheet outside Oxygen (tests only), on a
    header element, with dita.temp.dir as the only build property. Stands in
    for Oxygen's oxyf:getParameter and its copy_template mode.
-->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:oxyf="http://www.oxygenxml.com/functions"
    exclude-result-prefixes="#all" version="2.0">
    <xsl:import href="identity.xsl"/>
    <xsl:import href="../../../dita/template/xslt/courseMapTopicPage.xsl"/>

    <xsl:param name="temp" as="xs:string"/>
    <xsl:output omit-xml-declaration="yes"/>

    <xsl:function name="oxyf:getParameter" as="xs:string">
        <xsl:param name="name" as="xs:string"/>
        <xsl:sequence select="if ($name = 'dita.temp.dir') then $temp else ''"/>
    </xsl:function>

    <xsl:template match="/">
        <xsl:apply-templates select="*" mode="copy_template"/>
    </xsl:template>
</xsl:stylesheet>
